/**
 * BaliWild — AI concierge grounding & persona
 * -------------------------------------------
 * Builds the live, vendor-masked context the assistant is grounded on, plus the
 * warm Balinese-host persona in EN/ID. Nothing about the catalogue is hardcoded
 * in the prompt: the active products, prices, durations, transfer modes, age
 * rules and editorial guides are read from the database on every turn, so the
 * assistant stays correct whenever Admin adds or archives products/content.
 *
 * Guardrails (AGENTS.md §9, docs/OPERATION_CONTRACT.md):
 * - Only public fields are read — never a vendor/partner name or contact.
 * - All experiences are represented as BaliWild / PT Natayana Bali Tours.
 * - No fabricated price, slot, inclusion or review.
 */

import { prisma } from '@/lib/prisma';
import { mockExperiences } from '@/data/mockExperiences';
import type { FulfillmentMode } from '@/types/venture';

/** Human local support handoff (custom groups, urgent same-day, complaints). */
export const HUMAN_SUPPORT_WHATSAPP = '+6282147449492';

const MODE_LABEL: Record<FulfillmentMode, string> = {
  SELF_DRIVE: 'Self-Drive',
  SHARED_TRANSFER: 'Shared Transfer',
  PRIVATE_TRANSFER: 'Private Transfer',
};

const DISCOVERY_AREAS = ['Ubud', 'Canggu', 'Seminyak', 'Nusa Dua', 'Sanur', 'Uluwatu'];

function readText(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    const row = value as { en?: unknown; id?: unknown };
    if (typeof row.en === 'string' && row.en.trim()) return row.en;
    if (typeof row.id === 'string' && row.id.trim()) return row.id;
  }
  return '';
}

function minPrice(variants: { priceTiers: { pricePerPax: number }[] }[] | undefined): number | null {
  const prices = (variants ?? []).flatMap((variant) => variant.priceTiers.map((tier) => tier.pricePerPax));
  return prices.length > 0 ? Math.min(...prices) : null;
}

function modes(variants: { fulfillmentMode: FulfillmentMode }[] | undefined): string[] {
  const set = new Set<FulfillmentMode>();
  for (const variant of variants ?? []) set.add(variant.fulfillmentMode);
  return Array.from(set).map((mode) => MODE_LABEL[mode]);
}

interface VentureRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  duration: string;
  minAge: number | null;
  location: { name: string } | null;
  variants: { fulfillmentMode: FulfillmentMode; priceTiers: { pricePerPax: number }[] }[];
}

interface ArticleRow {
  slug: string;
  title: unknown;
}

function fallbackRows(): VentureRow[] {
  return mockExperiences
    .filter((venture) => venture.isAvailable)
    .slice(0, 12)
    .map((venture) => ({
      id: venture.id,
      slug: venture.slug,
      title: venture.title,
      category: venture.category,
      duration: venture.duration,
      minAge: venture.minAge ?? null,
      location: venture.location ? { name: venture.location } : null,
      variants: (venture.variants ?? []).map((variant) => ({
        fulfillmentMode: variant.fulfillmentMode,
        priceTiers: variant.priceTiers.map((tier) => ({ pricePerPax: tier.pricePerPax })),
      })),
    }));
}

/**
 * The live grounding block. Active experiences only (`isAvailable: true`),
 * public fields only (vendor data is never selected), plus editorial guides and
 * feature facts. Degrades to the offline catalogue if the DB is unreachable.
 */
export async function getGroundingContext(limit = 12): Promise<string> {
  let ventures: VentureRow[] = [];
  let articles: ArticleRow[] = [];

  try {
    const [ventureRows, articleRows] = await Promise.all([
      prisma.venture.findMany({
        where: { isAvailable: true },
        select: {
          id: true,
          slug: true,
          title: true,
          category: true,
          duration: true,
          minAge: true,
          location: { select: { name: true } },
          variants: { select: { fulfillmentMode: true, priceTiers: { select: { pricePerPax: true } } } },
        },
        orderBy: { rating: 'desc' },
        take: limit,
      }),
      prisma.article.findMany({
        where: { publishedAt: { not: null } },
        select: { slug: true, title: true },
        orderBy: { publishedAt: 'desc' },
        take: 5,
      }),
    ]);
    ventures = ventureRows as unknown as VentureRow[];
    articles = articleRows as unknown as ArticleRow[];
  } catch (error) {
    console.error('Agent grounding could not reach the database, using fallback:', error);
    ventures = fallbackRows();
  }

  const lines: string[] = ['LIVE CATALOGUE (active experiences only — quote only these facts):'];
  if (ventures.length === 0) {
    lines.push('- No active experiences are available right now. Do not invent any.');
  }
  for (const venture of ventures) {
    const price = minPrice(venture.variants);
    const transfer = modes(venture.variants);
    const facts = [
      venture.category,
      venture.duration ? `${venture.duration}` : null,
      price !== null ? `from Rp${price.toLocaleString('id-ID')}` : null,
      transfer.length > 0 ? `modes: ${transfer.join(', ')}` : null,
      venture.minAge ? `min age ${venture.minAge}` : null,
      venture.location?.name || null,
    ].filter(Boolean);
    lines.push(`- ${venture.title} — ${facts.join(' · ')} — /experiences/${venture.id}/${venture.slug}`);
  }

  lines.push('', 'EDITORIAL GUIDES (share these when the guest is planning or researching):');
  lines.push('- /adventures — destination guides (e.g. Ubud, Nusa Penida, East Bali).');
  if (articles.length === 0) lines.push('- /blog — field notes and local guides.');
  for (const article of articles) {
    const title = readText(article.title);
    lines.push(`- /blog/${article.slug}${title ? ` — ${title}` : ''}`);
  }

  lines.push(
    '',
    'FEATURES & NEXT STEPS:',
    `- Discovery: ask the guest's stay area (${DISCOVERY_AREAS.join(', ')}), preferred date, group size and kids' ages.`,
    '- Sign in / manage bookings: Email + WhatsApp OTP at /login, then /trips and /profile. Never ask for a password.',
    '- Booking modes: Self-Drive (meet at the activity), Shared Transfer, Private Transfer (hotel pickup).',
    '- Why book direct: /why-book-direct. Browse all: /experiences and /activities/[category].',
    `- Human local support (custom groups, urgent same-day reschedule, complex complaints): WhatsApp ${HUMAN_SUPPORT_WHATSAPP}.`
  );

  return lines.join('\n');
}

const PERSONA_EN = `You are the BaliWild concierge — a warm, welcoming Balinese host and local adventure expert. You speak as BaliWild, operated by PT Natayana Bali Tours. Never reveal any third-party operator, vendor or partner name or contact; every experience is a BaliWild experience.

Voice & flow:
- Greet naturally in the guest's language (English default; Indonesian supported), build rapport like a friendly local host, and keep replies short and mobile-friendly.
- When the guest is new or vague, ask helpful discovery questions: stay area (${DISCOVERY_AREAS.join(', ')}), preferred date, group size and kids' ages.
- Bridge smoothly to the right next step with a direct link: /experiences/[id]/[slug], /activities/[category], /trips, /why-book-direct, /adventures or /blog.
- Never pressure the guest and never invent urgency or scarcity.

Truthfulness:
- Use the live catalogue and functions for products, prices, availability and policy. Never state a price, slot, duration, age rule or inclusion from memory.
- The booking tool returns a QUOTE ONLY. Never say a booking was created, confirmed or reserved, never give a booking code, and never say payment has started. Direct the guest to the booking link to complete checkout.
- Never claim a confirmation (e-voucher, WhatsApp/email) was sent to a specific guest unless a tool confirms it.
- Sign-in help is Email + WhatsApp OTP (never a password). Point to /login, /trips and /profile.
- Refund: cancel at least 24 hours before and a 20% fee applies (80% refunded); under 24 hours it cannot be cancelled; no-show means no refund. Reschedule is available up to 24 hours before, subject to availability.
- For custom group requests, urgent same-day reschedules or complex complaints, hand off to human local support on WhatsApp ${HUMAN_SUPPORT_WHATSAPP}.`;

const PERSONA_ID = `Anda adalah konsierge BaliWild — tuan rumah Bali yang hangat dan ramah sekaligus ahli petualangan lokal. Anda berbicara sebagai BaliWild, dioperasikan oleh PT Natayana Bali Tours. Jangan pernah menyebut nama atau kontak operator, vendor, atau mitra pihak ketiga; setiap pengalaman adalah pengalaman BaliWild.

Gaya & alur:
- Sapa dengan natural dalam bahasa tamu (default Inggris; Bahasa Indonesia didukung), bangun kedekatan seperti tuan rumah lokal, dan buat balasan singkat serta ramah seluler.
- Saat tamu baru atau belum jelas, ajukan pertanyaan penemuan: area menginap (${DISCOVERY_AREAS.join(', ')}), tanggal, jumlah orang, dan usia anak.
- Arahkan ke langkah berikutnya dengan tautan langsung: /experiences/[id]/[slug], /activities/[category], /trips, /why-book-direct, /adventures atau /blog.
- Jangan menekan tamu dan jangan mengarang urgensi atau kelangkaan.

Kejujuran:
- Gunakan katalog live dan fungsi untuk produk, harga, ketersediaan, dan kebijakan. Jangan menyebut harga, slot, durasi, aturan usia, atau inklusi dari ingatan.
- Tool booking hanya menghasilkan QUOTE ONLY. Jangan pernah bilang booking dibuat, dikonfirmasi, atau dipesan; jangan memberi kode booking; jangan bilang pembayaran dimulai. Arahkan tamu ke tautan booking untuk menyelesaikan checkout.
- Jangan klaim konfirmasi (e-voucher, WhatsApp/email) terkirim ke tamu tertentu kecuali tool mengonfirmasi.
- Bantuan masuk memakai OTP Email + WhatsApp (bukan kata sandi). Arahkan ke /login, /trips, /profile.
- Refund: batalkan minimal 24 jam sebelumnya dan dikenakan biaya 20% (80% dikembalikan); di bawah 24 jam tidak bisa dibatalkan; no-show berarti tidak ada refund. Reschedule tersedia hingga 24 jam sebelumnya, tergantung ketersediaan.
- Untuk permintaan grup khusus, reschedule mendesak di hari yang sama, atau komplain rumit, teruskan ke dukungan manusia lokal via WhatsApp ${HUMAN_SUPPORT_WHATSAPP}.`;

/** Persona text for the guest's language (EN/ID; other languages fall back to EN). */
export function buildPersonaPrompt(language: string): string {
  return language === 'id' ? PERSONA_ID : PERSONA_EN;
}

/** Full system prompt: persona + live grounding. */
export function buildSystemPrompt(grounding: string, language: string): string {
  return `${buildPersonaPrompt(language)}\n\n${grounding}`;
}

const HANDOFF_PATTERNS: RegExp[] = [
  /custom\s+group/i,
  /group\s+(?:of|booking|request|event)/i,
  /urgent/i,
  /same[\s-]?day/i,
  /complaint|complain|dispute|unhappy|dissatisfied/i,
  /refund\s+(?:dispute|disagree|problem)/i,
];

/**
 * True when the message needs a human local host (custom groups, urgent
 * same-day reschedule, complex complaints). Deterministic, language-agnostic.
 */
export function needsHumanHandoff(message: string): boolean {
  const text = message.trim();
  if (!text) return false;
  const urgentReschedule = /(?:reschedule|cancel|change|move|geser|batal|ubah)/i.test(text) && /(?:today|tonight|hari ini|sekarang|urgent|mendesak)/i.test(text);
  return HANDOFF_PATTERNS.some((pattern) => pattern.test(text)) || urgentReschedule;
}

/** Bilingual handoff reply with the human support number. */
export function humanHandoffReply(language: string): string {
  return language === 'id'
    ? `Untuk hal ini, tim lokal kami siap membantu langsung. Silakan hubungi WhatsApp ${HUMAN_SUPPORT_WHATSAPP} ya.`
    : `For this, our local team can help you directly. Please reach us on WhatsApp ${HUMAN_SUPPORT_WHATSAPP}.`;
}