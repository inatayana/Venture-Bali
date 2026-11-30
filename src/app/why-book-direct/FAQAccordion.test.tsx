import { fireEvent, render, screen } from '@testing-library/react';
import { FAQAccordion } from './FAQAccordion';
import { WHY_BOOK_DIRECT_FAQS } from './faqs';

describe('FAQAccordion', () => {
  it('opens the first item by default and keeps every answer in the DOM for SEO', () => {
    render(<FAQAccordion />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(WHY_BOOK_DIRECT_FAQS.length);
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'true');
    for (const button of buttons.slice(1)) {
      expect(button).toHaveAttribute('aria-expanded', 'false');
    }

    for (const faq of WHY_BOOK_DIRECT_FAQS) {
      expect(screen.getByText(faq.answer)).toBeInTheDocument();
    }
  });

  it('collapses the open item when another question is clicked', () => {
    render(<FAQAccordion />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[1]);

    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
    expect(buttons[1]).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById('faq-answer-1')).not.toHaveAttribute('hidden');
    expect(document.getElementById('faq-answer-0')).toHaveAttribute('hidden');
  });
});
