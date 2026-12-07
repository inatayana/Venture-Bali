/**
 * BaliWild — Account activation service (SERVER ONLY)
 * -----------------------------------------------------
 * Issues single-use email OTPs for PENDING accounts created at checkout and
 * for ACTIVE accounts signing in. Shared by the OTP request endpoint and the
 * payment webhook, so there is one place that handles invalidation and TTL.
 *
 * OTP is dispatched in parallel via Email (Resend) and WhatsApp (Meta Cloud
 * API). WhatsApp uses a pre-approved AUTHENTICATION template by default,
 * falling back to a free-form text message only when no template name is
 * configured or in sandbox mode. Both channels are attempted with
 * Promise.allSettled; success requires at least one channel to deliver.
 */

import { prisma } from '@/lib/prisma';
import { whatsappClient } from '@/lib/whatsapp';
import { sendAccountOtpEmail, type OtpLocale } from './accountEmail';
import {
  generateOtpCode,
  hashOtpCode,
  otpExpiresAt,
  type AuthTokenPurposeValue,
} from './customerAuth';

const DUPLICATE_EMAIL_WINDOW_MS = 5 * 60_000;

/** Minimum digits required for a phone number to be eligible for WhatsApp. */
const MIN_WHATSAPP_DIGITS = 8;

/**
 * Normalise a phone number for WhatsApp delivery.
 * - Strips leading '+', spaces, dashes, parentheses.
 * * Converts local Indonesian numbers (08xxx) to international (628xxx).
 * Returns null when the number is empty or shorter than 8 digits.
 */
export function normalizePhone(whatsapp: string | null | undefined): string | null {
  if (!whatsapp) return null;

  const digits = whatsapp.replace(/[^\d]/g, '');
  if (digits.length < MIN_WHATSAPP_DIGITS) return null;

  // Local Indonesian format: 08xxx -> 628xxx
  if (digits.startsWith('08')) {
    return `62${digits.slice(1)}`;
  }

  return digits;
}

/** English-default OTP message body for WhatsApp text fallback. */
function whatsAppOtpBody(
  code: string,
  minutes: number,
  locale: OtpLocale = 'en',
): string {
  if (locale === 'id') {
    return [
      'Kode verifikasi BaliWild Anda',
      `Kode: ${code}`,
      `Berlaku ${minutes} menit. Jangan berbagi kode ini dengan siapa pun.`,
      '',
      'BaliWild — Own the wild.',
    ].join('\n');
  }

  return [
    'Your BaliWild verification code is',
    `${code}.`,
    `Valid for ${minutes} minutes. Do not share this code.`,
    '',
    'BaliWild — Own the wild.',
  ].join('\n');
}

/**
 * Send an OTP via WhatsApp. Uses a pre-approved AUTHENTICATION template when
 * WHATSAPP_OTP_TEMPLATE_NAME is configured; falls back to free-form text
 * message otherwise (e.g. sandbox mode). Returns false when the phone number
 * is missing or too short — never calls Meta API in that case.
 */
async function sendAccountOtpWhatsApp(
  whatsapp: string | null | undefined,
  code: string,
  purpose: AuthTokenPurposeValue,
  locale: OtpLocale = 'en',
): Promise<boolean> {
  const to = normalizePhone(whatsapp);
  if (!to) return false;

  const minutes = Number(
    process.env.CUSTOMER_OTP_TTL_MINUTES ?? '10',
  );

  // Use a pre-approved AUTHENTICATION template when configured (Meta
  // compliance outside the 24-hour customer service window).
  const templateNameEnv = process.env.WHATSAPP_OTP_TEMPLATE_NAME;
  if (templateNameEnv) {
    const result = await whatsappClient.sendTemplateMessage(to, templateNameEnv, locale, [
      { type: 'text', text: code },
      { type: 'text', text: String(minutes) },
    ]);
    return result.success;
  }

  // Fallback: free-form text message (sandbox / dev only).
  const result = await whatsappClient.sendTextMessage(
    to,
    whatsAppOtpBody(code, minutes, locale),
  );
  return result.success;
}

export async function issueAccountOtp(input: {
  accountId: string;
  email: string;
  /** WhatsApp number in any common format; validated & normalised internally. */
  whatsapp?: string | null;
  purpose: AuthTokenPurposeValue;
  locale?: OtpLocale;
}): Promise<boolean> {
  const code = generateOtpCode();
  const tokenHash = hashOtpCode(code, input.purpose);
  if (!tokenHash) return false; // fail closed when the secret is missing

  // A new code makes every earlier unconsumed code for this purpose useless.
  await prisma.$transaction([
    prisma.authToken.updateMany({
      where: {
        accountId: input.accountId,
        purpose: input.purpose,
        consumedAt: null,
      },
      data: { consumedAt: new Date() },
    }),
    prisma.authToken.create({
      data: {
        accountId: input.accountId,
        tokenHash,
        purpose: input.purpose,
        expiresAt: otpExpiresAt(),
      },
    }),
  ]);

  const locale = input.locale ?? 'en';

  // Parallel dispatch: Email + WhatsApp. Both are attempted; success requires
  // at least one channel to deliver.
  const [emailResult, whatsappResult] = await Promise.allSettled([
    sendAccountOtpEmail(input.email, code, input.purpose, locale),
    input.whatsapp
      ? sendAccountOtpWhatsApp(input.whatsapp, code, input.purpose, locale)
      : Promise.resolve(false),
  ]);

  const emailOk =
    emailResult.status === 'fulfilled' && emailResult.value === true;
  const whatsappOk =
    whatsappResult.status === 'fulfilled' && whatsappResult.value === true;

  // Development fallback: when neither channel is configured, log the OTP to
  // the server console so local testing never blocks. Return true so the
  // signup/verify flow can proceed in non-production.
  if (
    !emailOk &&
    !whatsappOk &&
    process.env.NODE_ENV !== 'production' &&
    !process.env.RESEND_API_KEY &&
    !process.env.WHATSAPP_ACCESS_TOKEN
  ) {
    console.log(
      `[dev] OTP for ${input.email} (whatsapp=${input.whatsapp ?? '-'}, purpose=${input.purpose}, locale=${locale}): ${code}`,
    );
    return true;
  }

  return emailOk || whatsappOk;
}

/**
 * Called after a booking becomes PAID. Sends the activation code once; webhook
 * retries within the dedupe window do not send another email.
 */
export async function sendAccountActivationOtp(bookingId: string): Promise<void> {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { customer: { select: { account: true, whatsapp: true } } },
  });

  const account = booking?.customer.account;
  if (!account || account.status !== 'PENDING') return;

  const recent = await prisma.authToken.findFirst({
    where: {
      accountId: account.id,
      purpose: 'ACTIVATE',
      createdAt: { gte: new Date(Date.now() - DUPLICATE_EMAIL_WINDOW_MS) },
    },
    select: { id: true },
  });
  if (recent) return;

  await issueAccountOtp({
    accountId: account.id,
    email: account.email,
    whatsapp: booking?.customer.whatsapp ?? null,
    purpose: 'ACTIVATE',
  });
}
