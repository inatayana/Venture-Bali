import { issueAccountOtp } from './accountActivation';
import { prisma } from '@/lib/prisma';
import { whatsappClient } from '@/lib/whatsapp';
import { sendAccountOtpEmail } from './accountEmail';
import {
  generateOtpCode,
  hashOtpCode,
  otpExpiresAt,
} from './customerAuth';

// ============ MOCKS ============

jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(async (ops: Array<Promise<unknown>>) => Promise.all(ops)),
    authToken: {
      updateMany: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock('@/lib/whatsapp', () => ({
  whatsappClient: {
    sendTemplateMessage: jest.fn(),
    sendTextMessage: jest.fn(),
  },
}));

jest.mock('./accountEmail', () => ({
  sendAccountOtpEmail: jest.fn(),
}));

jest.mock('./customerAuth', () => ({
  generateOtpCode: jest.fn(),
  hashOtpCode: jest.fn(),
  otpExpiresAt: jest.fn(),
}));

const mockUpdateMany = prisma.authToken.updateMany as jest.Mock;
const mockCreate = prisma.authToken.create as jest.Mock;
const mockSendTemplate = whatsappClient.sendTemplateMessage as jest.Mock;
const mockSendText = whatsappClient.sendTextMessage as jest.Mock;
const mockSendEmail = sendAccountOtpEmail as jest.Mock;
const mockGenerateOtpCode = generateOtpCode as jest.Mock;
const mockHashOtpCode = hashOtpCode as jest.Mock;
const mockOtpExpiresAt = otpExpiresAt as jest.Mock;

const baseInput = {
  accountId: 'acc-1',
  email: 'guest@example.com',
  purpose: 'ACTIVATE' as const,
};

beforeEach(() => {
  // Reset all mock call history and implementations, then set defaults.
  jest.resetAllMocks();

  mockGenerateOtpCode.mockReturnValue('123456');
  mockHashOtpCode.mockReturnValue('hashed-otp' as string | null);
  mockOtpExpiresAt.mockReturnValue(new Date('2026-12-01T00:00:00Z'));

  mockUpdateMany.mockResolvedValue({ count: 1 });
  mockCreate.mockResolvedValue({ id: 'tok-1' });

  // Default: no email, no whatsapp configured (dev fallback)
  mockSendEmail.mockResolvedValue(false);
  mockSendTemplate.mockResolvedValue({ success: false });
  mockSendText.mockResolvedValue({ success: false });

  // Ensure non-production env for dev fallback tests
  (process.env as Record<string, string>).NODE_ENV = 'test';
  delete process.env.RESEND_API_KEY;
  delete process.env.WHATSAPP_ACCESS_TOKEN;
  delete process.env.WHATSAPP_OTP_TEMPLATE_NAME;
});

afterEach(() => {
  delete process.env.RESEND_API_KEY;
  delete process.env.WHATSAPP_ACCESS_TOKEN;
  delete process.env.WHATSAPP_OTP_TEMPLATE_NAME;
});

describe('issueAccountOtp', () => {
  it('succeeds with email only when RESEND_API_KEY is configured', async () => {
    process.env.RESEND_API_KEY = 're_test';
    mockSendEmail.mockResolvedValue(true);

    const result = await issueAccountOtp(baseInput);

    expect(result).toBe(true);
    expect(mockSendEmail).toHaveBeenCalledWith(
      'guest@example.com',
      '123456',
      'ACTIVATE',
      'en',
    );
    // WhatsApp not attempted when no phone provided
    expect(mockSendTemplate).not.toHaveBeenCalled();
    expect(mockSendText).not.toHaveBeenCalled();
  });

  it('succeeds with WhatsApp template when email fails and template configured', async () => {
    process.env.WHATSAPP_ACCESS_TOKEN = 'ea_test';
    process.env.WHATSAPP_OTP_TEMPLATE_NAME = 'baliwild_auth_otp';
    mockSendTemplate.mockResolvedValue({ success: true });

    const result = await issueAccountOtp({
      ...baseInput,
      whatsapp: '08123456789',
    });

    expect(result).toBe(true);
    expect(mockSendTemplate).toHaveBeenCalledWith(
      '628123456789', // normalized from 08123456789
      'baliwild_auth_otp',
      'en',
      [
        { type: 'text', text: '123456' },
        { type: 'text', text: '10' },
      ],
    );
  });

  it('succeeds with WhatsApp text fallback when no template name configured', async () => {
    process.env.WHATSAPP_ACCESS_TOKEN = 'ea_test';
    // No WHATSAPP_OTP_TEMPLATE_NAME → text fallback
    mockSendText.mockResolvedValue({ success: true });

    const result = await issueAccountOtp({
      ...baseInput,
      whatsapp: '+62 812-3456-789',
    });

    expect(result).toBe(true);
    expect(mockSendText).toHaveBeenCalledWith(
      '628123456789', // normalized: stripped +, spaces, dashes
      expect.stringContaining('Your BaliWild verification code is'),
    );
    expect(mockSendTemplate).not.toHaveBeenCalled();
  });

  it('returns false when phone is empty and email fails', async () => {
    process.env.RESEND_API_KEY = 're_test';
    mockSendEmail.mockResolvedValue(false);

    const result = await issueAccountOtp({
      ...baseInput,
      whatsapp: null as string | null,
    });

    expect(result).toBe(false);
    expect(mockSendTemplate).not.toHaveBeenCalled();
    expect(mockSendText).not.toHaveBeenCalled();
  });

  it('returns false when phone is shorter than 8 digits (phone guard)', async () => {
    process.env.RESEND_API_KEY = 're_test';
    mockSendEmail.mockResolvedValue(false);

    const result = await issueAccountOtp({
      ...baseInput,
      whatsapp: '0812', // only 4 digits
    });

    expect(result).toBe(false);
    expect(mockSendTemplate).not.toHaveBeenCalled();
    expect(mockSendText).not.toHaveBeenCalled();
  });

  it('normalizes local Indonesian number 08xxx to 628xxx', async () => {
    process.env.RESEND_API_KEY = 're_test';
    process.env.WHATSAPP_ACCESS_TOKEN = 'ea_test';
    process.env.WHATSAPP_OTP_TEMPLATE_NAME = 'baliwild_auth_otp';
    mockSendEmail.mockResolvedValue(false);
    mockSendTemplate.mockResolvedValue({ success: true });

    await issueAccountOtp({
      ...baseInput,
      whatsapp: '08123456789',
    });

    expect(mockSendTemplate).toHaveBeenCalledWith(
      '628123456789',
      expect.any(String),
      expect.any(String),
      expect.any(Array),
    );
  });

  it('falls back to console log and returns true in dev when neither channel configured', async () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    (process.env as Record<string, string>).NODE_ENV = 'development';

    const result = await issueAccountOtp(baseInput);

    expect(result).toBe(true);
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('[dev] OTP for guest@example.com'),
    );
    logSpy.mockRestore();
  });

  it('returns false in production when neither channel configured', async () => {
    (process.env as Record<string, string>).NODE_ENV = 'production';

    const result = await issueAccountOtp(baseInput);

    expect(result).toBe(false);
  });

  it('passes locale to email and WhatsApp template', async () => {
    process.env.RESEND_API_KEY = 're_test';
    process.env.WHATSAPP_ACCESS_TOKEN = 'ea_test';
    process.env.WHATSAPP_OTP_TEMPLATE_NAME = 'baliwild_auth_otp';
    mockSendEmail.mockResolvedValue(false);
    mockSendTemplate.mockResolvedValue({ success: true });

    await issueAccountOtp({
      ...baseInput,
      whatsapp: '08123456789',
      locale: 'id',
    });

    expect(mockSendEmail).toHaveBeenCalledWith(
      'guest@example.com',
      '123456',
      'ACTIVATE',
      'id',
    );
    expect(mockSendTemplate).toHaveBeenCalledWith(
      '628123456789',
      'baliwild_auth_otp',
      'id',
      expect.any(Array),
    );
  });

  it('fails closed when OTP hash cannot be generated', async () => {
    mockHashOtpCode.mockReturnValueOnce(null as string | null);

    const result = await issueAccountOtp(baseInput);

    expect(result).toBe(false);
    expect(mockSendEmail).not.toHaveBeenCalled();
  });
});
