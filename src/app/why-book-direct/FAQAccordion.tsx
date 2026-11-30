'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { WHY_BOOK_DIRECT_FAQS } from './faqs';

/**
 * Collapsible FAQ for the mobile-first landing page. Answers stay in the DOM
 * (hidden, not unmounted) so the FAQPage structured data still matches what a
 * crawler can see. The first item is open by default.
 */
export function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-900">
      {WHY_BOOK_DIRECT_FAQS.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={faq.question}>
            <h3>
              <button
                type="button"
                id={`faq-question-${index}`}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-base font-bold transition-colors hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand sm:px-6"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-brand-ink transition-transform dark:text-brand ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={`faq-answer-${index}`}
              role="region"
              aria-labelledby={`faq-question-${index}`}
              hidden={!isOpen}
              className="px-5 pb-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 sm:px-6"
            >
              {faq.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
