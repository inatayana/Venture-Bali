import { render, screen, within } from '@testing-library/react';
import WhyBookDirectPage from './page';
import { WHY_BOOK_DIRECT_FAQS } from './faqs';
import { BRAND_WHATSAPP_NUMBER } from '@/lib/brand';
import { mockExperiences } from '@/data/mockExperiences';
import { formatCurrency } from '@/lib/fx';

jest.mock('@/components/layout/GlobalDesktopHeader', () => ({
  GlobalDesktopHeader: () => <div />,
}));

describe('WhyBookDirectPage', () => {
  it('renders the hero with the Bali-owned badge and an inverse wordmark', () => {
    const { container } = render(<WhyBookDirectPage />);

    expect(screen.getByRole('heading', { level: 1, name: /Own the Wild — Keep 20–30% More in Bali/i })).toBeInTheDocument();
    expect(screen.getAllByText(/100% Bali-Owned & Operated/i).length).toBeGreaterThanOrEqual(1);

    // The wordmark must stay white on the ink hero in BOTH themes.
    const wordmark = container.querySelector('span.inline-flex.font-heading');
    expect(wordmark?.className).toContain('text-white');
  });

  it('offers mobile quick jumps to every key section', () => {
    render(<WhyBookDirectPage />);

    const nav = screen.getByRole('navigation', { name: /Jump to section/i });
    for (const label of ['Commission Split', 'Savings Calculator', 'Local Impact', 'FAQ']) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('renders mobile comparison cards with BaliWild direct first', () => {
    const { container } = render(<WhyBookDirectPage />);

    const cards = container.querySelectorAll('[aria-label="Price comparison cards"] article');
    // One set in the commission section + one set inside the calculator.
    expect(cards.length).toBeGreaterThanOrEqual(10);
    expect(cards[0]).toHaveTextContent('BaliWild (Direct)');
    expect(cards[0]).toHaveTextContent('Stays in Bali');
    expect(screen.getAllByText('GetYourGuide').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/−\$30/).length).toBeGreaterThanOrEqual(2);
  });

  it('uses catalogue prices instead of the old hardcoded sample', () => {
    render(<WhyBookDirectPage />);

    expect(screen.getByText(/Ubud ATV Jungle Ride through Rice Terraces and Waterfalls/i)).toBeInTheDocument();
    expect(screen.getByText(/From-price read from the BaliWild catalogue/i)).toBeInTheDocument();
    // Read from the catalogue at render time — never the old hardcoded 800.000.
    // The calculator opens with 2 travellers, so the table shows the x2 total.
    const sample = mockExperiences.find((v) => v.slug === 'ubud-atv-jungle-ride');
    expect(sample).toBeDefined();
    expect(sample!.priceIdr).not.toBe(800000);
    expect(screen.getAllByText(formatCurrency(sample!.priceIdr * 2, 'IDR')).length).toBeGreaterThanOrEqual(1);
  });

  it('places the shared local-impact pillars before the FAQ', () => {
    render(<WhyBookDirectPage />);

    for (const heading of [
      'Direct Local Livelihoods',
      'Safety & Gear Reinvestment',
      'Tri Hita Karana Commitment',
    ]) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    }

    const impact = document.getElementById('impact');
    const faq = document.getElementById('faq');
    expect(impact).not.toBeNull();
    expect(faq).not.toBeNull();
    expect(
      (impact!.compareDocumentPosition(faq!) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    ).toBe(true);
  });

  it('keeps a single FAQPage schema in sync with the visible accordion', () => {
    const { container } = render(<WhyBookDirectPage />);

    const scripts = container.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);

    const graphs = JSON.parse(scripts[0].textContent ?? '');
    expect(Array.isArray(graphs)).toBe(true);
    const faqGraph = graphs.find((graph: { '@type'?: string }) => graph['@type'] === 'FAQPage');
    expect(faqGraph).toBeDefined();
    expect(faqGraph.mainEntity).toHaveLength(WHY_BOOK_DIRECT_FAQS.length);
    expect(faqGraph.mainEntity[0].name).toBe(WHY_BOOK_DIRECT_FAQS[0].question);
    expect(faqGraph.mainEntity[0].acceptedAnswer.text).toBe(WHY_BOOK_DIRECT_FAQS[0].answer);
  });

  it('links the sticky conversion bar to the real Ubud WhatsApp number', () => {
    render(<WhyBookDirectPage />);

    const links = screen.getAllByRole('link', { name: /WhatsApp/i });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) {
      expect(link).toHaveAttribute('href', expect.stringContaining(BRAND_WHATSAPP_NUMBER));
    }
    expect(screen.queryByText(/6281234567890/)).not.toBeInTheDocument();
  });
});
