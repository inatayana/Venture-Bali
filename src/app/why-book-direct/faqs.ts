/**
 * Single source of truth for /why-book-direct FAQ copy.
 * Used by both the visible accordion and the FAQPage JSON-LD so Google never
 * sees structured data that disagrees with the page.
 */

export interface WhyBookDirectFaq {
  question: string;
  answer: string;
}

export const WHY_BOOK_DIRECT_FAQS: readonly WhyBookDirectFaq[] = [
  {
    question: 'Is it safe to book direct?',
    answer:
      'Yes. We are a licensed Indonesian PT (PT Natayana Bali Tours). Your payment is processed by Midtrans (Bank Indonesia licensed). All activities are covered by JRP Public Liability Insurance.',
  },
  {
    question: 'What if I need to cancel?',
    answer:
      '80% refund when you cancel at least 24 hours before the activity. Non-refundable within 24 hours because the guide is already committed. Free reschedule at least 24 hours before.',
  },
  {
    question: 'Do you offer hotel pickup?',
    answer:
      'Yes. Shared transfer is per person, private transfer is per vehicle, from all Bali zones. Or choose self-drive and meet us at the activity point.',
  },
  {
    question: 'Can I pay in my currency?',
    answer:
      'We charge in IDR (best rate). The page shows estimated USD, EUR, AUD, SGD, CNY, INR, KRW and JPY for reference only.',
  },
] as const;
