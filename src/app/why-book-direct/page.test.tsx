import { render, screen, within } from '@testing-library/react';
import WhyBookDirectPage from './page';
import { WHY_BOOK_DIRECT_FAQS } from './faqs';
import { BRAND_WHATSAPP_NUMBER } from '@/lib/brand';
import { mockExperiences } from '@/data/mockExperiences';
import { formatCurrency } from '@/lib/fx';
import { getSiteReviewSummary } from '@/lib/siteReviewSummary';
import { resolveGuestTotalIdr } from '@/lib/priceTiers';

jest.mock('@/components/layout/GlobalDesktopHeader', () => ({
  GlobalDesktopHeader: () => <div />,
}));

jest.mock('@/lib/siteReviewSummary', () => ({
  getSiteReviewSummary: jest.fn().mockResolvedValue(null),
}));

const mockReviewSummary = getSiteReviewSummary as jest.MockedFunction<
  typeof getSiteReviewSummary
>;

async function renderPage() {
  return render(await WhyBookDirectPage());
}

describe('WhyBookDirectPage', () => {
  beforeEach(() => {
    mockReviewSummary.mockResolvedValue(null);
  });

  it('renders the hero with the Bali-owned badge and an inverse wordmark', async () => {
    const { container } = await renderPage();

    expect(screen.getByRole('heading', { level: 1, name: /Own the Wild — Keep 20–30% More in Bali/i })).toBeInTheDocument();
    expect(screen.getAllByText(/100% Bali-Owned & Operated/i).length).toBeGreaterThanOrEqual(1);

    // The wordmark must stay white on the ink hero in BOTH themes.
    const wordmark = container.querySelector('span.inline-flex.font-heading');
    expect(wordmark?.className).toContain('text-white');
  });

  it('offers mobile quick jumps to every key section', async () => {
    await renderPage();

    const nav = screen.getByRole('navigation', { name: /Jump to section/i });
    for (const label of ['Price & Impact', 'Local Impact', 'FAQ']) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('renders ONE unified comparison module with brand-safe channel labels', async () => {
    const { container } = await renderPage();

    const cards = container.querySelectorAll('[aria-label="Price comparison cards"] article');
    // Exactly one chain of cards — no second stacked comparison table.
    expect(cards).toHaveLength(3);
    expect(cards[0]).toHaveTextContent(/BaliWild \(Book Direct — 0% Middleman Fee\)/i);
    expect(cards[0]).toHaveTextContent('Stays in Bali');

    expect(screen.queryByText('GetYourGuide')).not.toBeInTheDocument();
    expect(screen.queryByText('Klook')).not.toBeInTheDocument();
    expect(screen.queryByText('Viator')).not.toBeInTheDocument();
    expect(screen.queryByText('Airbnb Experiences')).not.toBeInTheDocument();
  });

  it('renders a single comparison table and an activity selector', async () => {
    const { container } = await renderPage();

    expect(container.querySelectorAll('table')).toHaveLength(1);
    expect(screen.getByLabelText(/Activity/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Travellers/i)).toBeInTheDocument();
  });

  it('uses catalogue prices instead of the old hardcoded sample', async () => {
    await renderPage();

    expect(screen.getByText(/Ubud ATV Jungle Ride through Rice Terraces and Waterfalls/i)).toBeInTheDocument();
    expect(screen.getByText(/Catalogue group-size tier:/i)).toBeInTheDocument();
    // Read from the catalogue at render time — never the old hardcoded 800.000.
    // The calculator opens with 2 travellers, so the real 2-pax band applies.
    const sample = mockExperiences.find((v) => v.slug === 'ubud-atv-jungle-ride');
    expect(sample).toBeDefined();
    expect(sample!.priceIdr).not.toBe(800000);
    const variant =
      sample!.variants.find((v) => /self drive/i.test(v.title)) ?? sample!.variants[0];
    const expectedTotal = resolveGuestTotalIdr(2, variant?.priceTiers, sample!.priceIdr);
    expect(expectedTotal).toBe(900000);
    expect(screen.getAllByText(formatCurrency(expectedTotal, 'IDR')).length).toBeGreaterThanOrEqual(1);
  });

  it('places the shared local-impact pillars before the FAQ', async () => {
    await renderPage();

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

  it('uses the verified field-photo alt text', async () => {
    await renderPage();
    expect(
      screen.getByAltText('Guided ATV trail ride through Bali jungle terrain')
    ).toBeInTheDocument();
  });

  it('omits a numeric rating when there are no approved reviews', async () => {
    await renderPage();
    expect(screen.queryByText(/\/5 from/i)).not.toBeInTheDocument();
  });

  it('renders the DB aggregate rating only when reviews exist', async () => {
    mockReviewSummary.mockResolvedValue({ reviewCount: 12, averageRating: 4.8 });
    await renderPage();
    expect(screen.getByText(/4\.8\/5 from 12 verified reviews/i)).toBeInTheDocument();
  });

  it('keeps a single FAQPage schema in sync with the visible accordion', async () => {
    const { container } = await renderPage();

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

  it('links the sticky conversion bar to the real Ubud WhatsApp number', async () => {
    await renderPage();

    const links = screen.getAllByRole('link', { name: /WhatsApp/i });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) {
      expect(link).toHaveAttribute('href', expect.stringContaining(BRAND_WHATSAPP_NUMBER));
    }
    expect(screen.queryByText(/6281234567890/)).not.toBeInTheDocument();
  });
});
