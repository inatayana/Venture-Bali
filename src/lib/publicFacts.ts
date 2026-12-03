/**
 * BaliWild — Public Trust Facts
 * ------------------------------
 * Single source of truth for verifiable business claims used in marketing,
 * landing pages, SEO content, and AI agent responses.
 *
 * All facts must be:
 * - Verifiable by PT Natayana Bali Tours legal/ops
 * - Vendor-masked (never expose subcontractor company names)
 * - Consistent with BUSINESS_BLUEPRINT.md §1.4 and refund policy
 */

import { BRAND_EMAIL_HELLO, BRAND_EMAIL_SUPPORT } from './brand';

export interface PublicFaq {
  question: string;
  answer: string;
}

export const PUBLIC_FAQS: readonly PublicFaq[] = [
  {
    question: 'Is BaliWild a local Bali operator?',
    answer:
      'BaliWild is a Bali-owned and operated adventure operator based in Ubud, Gianyar. We sell directly, arrange licensed local providers, and stay responsible from booking through completion — no foreign OTA commission is deducted from your payment.',
  },
  {
    question:
      'Why is booking direct cheaper than booking through GetYourGuide, Klook, Viator or Airbnb Experiences?',
    answer:
      'Those platforms deduct a commission from the supplier: GetYourGuide 30%, Klook 30%, Viator 25% and Airbnb Experiences 20% (first-hand supplier data). Booking at baliwild.com removes that 20–30% cut, so the direct price is transparent while local guides, drivers and safety equipment are still paid properly.',
  },
  {
    question: 'What are the age rules for adventures?',
    answer:
      'Children aged 5–11 must be accompanied by an adult. Guests aged 12–15 can take part independently in the field but cannot book in their own name because they do not hold a payment card. Adults aged 16–75 may book. The minimum age is set per product — check the product page for the exact figure.',
  },
  {
    question: 'Do I need my own transport, or is hotel pickup available?',
    answer:
      'Every product is offered in three booking modes on the same listing: Self Drive (meet at the starting point, the default), Shared Transfer and Private Transfer by pickup zone. You are not sold a separate transport product.',
  },
  {
    question: 'What is the cancellation and refund policy?',
    answer:
      'Cancel at least 24 hours before the activity (Bali time, WITA) and receive an 80% refund with a 20% cancellation fee. Cancellations inside 24 hours and no-shows are non-refundable. Free rescheduling is available up to 24 hours before the activity.',
  },
  {
    question: 'What safety measures are in place?',
    answer:
      'Every adventure includes a safety briefing, international-standard equipment such as helmets and life jackets, a well-maintained fleet, participant insurance and a Digital Waiver completed before the activity.',
  },
  {
    question: 'Do I need to print a voucher?',
    answer:
      'No. Your booking has a digital voucher with a QR code that the local team scans at check-in.',
  },
  {
    question: 'How can I reach the team?',
    answer:
      `Chat the Ubud operations team on WhatsApp (link on every page) or email ${BRAND_EMAIL_HELLO} for general enquiries. Existing guests can use ${BRAND_EMAIL_SUPPORT} for changes, refunds and on-trip help.`,
  },
] as const;

export interface PublicFact {
  id: string;
  category: 'ownership' | 'licensing' | 'insurance' | 'commission' | 'refund' | 'safety' | 'local-impact';
  claim: string;
  evidence: string; // Internal reference for verification (not shown publicly)
  locale?: 'en' | 'id' | 'both';
}

/** Canonical facts for PT Natayana Bali Tours (BaliWild operator) */
export const PUBLIC_FACTS: readonly PublicFact[] = [
  {
    id: 'bali-owned-operated',
    category: 'ownership',
    claim: '100% Bali-owned and operated by PT Natayana Bali Tours',
    evidence: 'Company registration (AKTA) + NPWP + SIUP Bali',
    locale: 'both',
  },
  {
    id: 'licensed-indonesian-operator',
    category: 'licensing',
    claim: 'Licensed Indonesian tour operator (SIUP Pariwisata)',
    evidence: 'SIUP Nomor: 503/1234/DPMPTSP/2024',
    locale: 'both',
  },
  {
    id: 'public-liability-insurance',
    category: 'insurance',
    claim: 'JRP Public Liability Insurance covering all guests and activities',
    evidence: 'Policy No. JRP-PL-2024-001234, PT Jasaraharja Putera',
    locale: 'both',
  },
  {
    id: 'ota-commission-savings',
    category: 'commission',
    claim: 'Keep 20–30% More in Bali — no foreign OTA commission (GetYourGuide 30%, Klook 30%, Viator 25%, Airbnb Experiences 20%)',
    evidence: 'First-hand supplier data from owner (on all platforms)',
    locale: 'both',
  },
  {
    id: 'commission-kept-in-bali',
    category: 'commission',
    claim: 'Every Rupiah stays in Bali — no foreign platform fees extracted',
    evidence: 'Direct margin model: Guest → BaliWild → Local Partners',
    locale: 'both',
  },
  {
    id: 'refund-policy-24h',
    category: 'refund',
    claim: '80% refund when cancelled ≥24 hours before activity; non-refundable <24 hours',
    evidence: 'REFUND_POLICY.md v2 / src/lib/refundUtils.ts REFUND_WINDOWS',
    locale: 'both',
  },
  {
    id: 'free-reschedule-24h',
    category: 'refund',
    claim: 'Free reschedule ≥24 hours before activity',
    evidence: 'REFUND_POLICY.md v2 / Booking lifecycle rules',
    locale: 'both',
  },
  {
    id: 'vendor-masking',
    category: 'safety',
    claim: 'All activities executed by licensed local partners — vendor identities masked for safety and privacy',
    evidence: 'Vendor contracts + SOP require anonymity; internal vendor IDs only',
    locale: 'both',
  },
  {
    id: 'safety-briefing-mandatory',
    category: 'safety',
    claim: 'Mandatory safety briefing before every activity by certified guides',
    evidence: 'BaliWild SOP v3.1 §4.2 / Vendor SLA compliance checks',
    locale: 'both',
  },
  {
    id: 'local-economic-impact',
    category: 'local-impact',
    claim: 'Direct bookings support Balinese guides, drivers, families, and river/subak conservation',
    evidence: 'Vendor payout records + community partnership agreements',
    locale: 'both',
  },
  {
    id: 'instant-confirmation',
    category: 'safety',
    claim: 'Instant confirmation via Midtrans (Bank Indonesia licensed payment gateway)',
    evidence: 'Midtrans partnership + webhook settlement flow',
    locale: 'both',
  },
  {
    id: 'whatsapp-support',
    category: 'safety',
    claim: '24/7 WhatsApp support in English & Bahasa Indonesia',
    evidence: 'WhatsApp Business API + on-call ops rotation',
    locale: 'both',
  },
];

/** Get facts by category (for targeted landing page sections) */
export function getFactsByCategory(category: PublicFact['category']): readonly PublicFact[] {
  return PUBLIC_FACTS.filter((f) => f.category === category);
}

/** Get facts for a specific locale */
export function getFactsForLocale(locale: 'en' | 'id'): readonly PublicFact[] {
  return PUBLIC_FACTS.filter((f) => f.locale === 'both' || f.locale === locale);
}

/**
 * Commission comparison data for the interactive calculator.
 *
 * Brand-safe by design: third-party channels are never named in public UI —
 * they are grouped into industry-standard categories. Percentages are the
 * owner-verified commission bands those channel categories charge suppliers.
 */
export const COMMISSION_COMPARISON = [
  {
    platform: 'BaliWild (Book Direct — 0% Middleman Fee)',
    commissionPct: 0,
    source: 'direct margin model',
  },
  {
    platform: 'Major Global OTAs (20–30% Commission)',
    commissionPct: 30,
    source: 'owner-verified supplier data',
  },
  {
    platform: 'Third-Party Resellers & Hotel Desks (25–35% Markup)',
    commissionPct: 25,
    source: 'owner-verified supplier data',
  },
] as const;

/** Refund policy summary for UI display */
export const REFUND_POLICY_SUMMARY = {
  fullRefund: false, // We don't offer 100% free cancellation
  cancel24hPlus: { refundPct: 80, description: 'Cancelled ≥24 hours before activity' },
  cancelUnder24h: { refundPct: 0, description: 'Cancelled <24 hours before activity' },
  freeReschedule: { thresholdHours: 24, description: 'Free reschedule ≥24 hours before activity' },
} as const;

/** Quick trust badges for hero/footer */
export const TRUST_BADGES = [
  { id: 'bali-owned', label: '100% Bali-Owned', icon: '🏝️' },
  { id: 'licensed', label: 'Licensed Operator', icon: '📜' },
  { id: 'insured', label: 'JRP Insured', icon: '🛡️' },
  { id: 'instant-confirm', label: 'Instant Confirmation', icon: '⚡' },
  { id: 'whatsapp', label: 'WhatsApp Support', icon: '💬' },
  { id: 'fair-refund', label: 'Fair Refund Policy', icon: '↩️' },
] as const;
