import { render, screen, within } from '@testing-library/react';
import AboutPage from './page';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { LocaleProvider } from '@/components/locale/LocaleProvider';

// The shared desktop header owns router/search contexts; this page test only
// asserts the About content, so render a neutral stub in its place.
jest.mock('@/components/layout/GlobalDesktopHeader', () => ({
  GlobalDesktopHeader: () => <div />,
}));

describe('AboutPage — EN default', () => {
  it('renders the hero mission headline, eyebrow, subheadline and proof strip', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.getByText(/SUSTAINABLE LOCAL HOSPITALITY • GIANYAR, BALI/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Every Adventure You Book Helps Keep Bali's Culture & Livelihoods Thriving/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Great travel shouldn't drain the island you came to love/i)).toBeInTheDocument();
    expect(screen.getByText(/local Balinese youth and guides/i)).toBeInTheDocument();

    // 3-item proof strip
    expect(screen.getByText(/0% Overseas OTA Cut/i)).toBeInTheDocument();
    expect(screen.getByText(/Built by Local Youth & Guides/i)).toBeInTheDocument();
    expect(screen.getByText(/Licensed & Insured/i)).toBeInTheDocument();
  });

  it('renders the hero CTAs pointing at /experiences and #origin-story', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.getByRole('link', { name: /Book a Local-Led Adventure →/i })).toHaveAttribute(
      'href',
      '/experiences'
    );
    expect(screen.getByRole('link', { name: /Read Our Story/i })).toHaveAttribute(
      'href',
      '#origin-story'
    );
  });

  it('renders the #origin-story section with photo, narrative and 3 warm pillars', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.getByText(/HOW BALIWILD BEGAN/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Built by Local Balinese Youth. Welcoming You Like New Family./i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByAltText(/BaliWild team welcoming guests with genuine Balinese smiles/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /BaliWild started right here in Sukawati and Ubud, Gianyar from a simple truth we saw every day on the ground/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /We built BaliWild \(PT Natayana Bali Tours\) as a homegrown team of young Balinese guides, drivers, and coordinators/i
      )
    ).toBeInTheDocument();

    expect(screen.getByText(/Genuine Balinese Warmth/i)).toBeInTheDocument();
    expect(screen.getByText(/Local Youth & Community Empowerment/i)).toBeInTheDocument();
    expect(screen.getByText(/One Family-Style WhatsApp Concierge/i)).toBeInTheDocument();
  });

  it('has zero mixed-language leaks in English mode', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.queryByText(/Saat Anda memesan langsung/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Harga jujur langsung/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Setiap Petualangan Yang Anda Pesan/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/BAGAIMANA BALIWILD BERMULA/i)).not.toBeInTheDocument();
  });

  it('tells the grounded Subak / Banjar / Tri Hita Karana story', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.getByRole('heading', { name: /Rooted in Gianyar’s Living Heritage/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Subak/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Banjar/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Tri Hita Karana/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renders the three commitments with dignity and no overpromises', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    for (const title of [
      'Fair Local Livelihoods',
      'Safety & Gear Reinvestment',
      'Tri Hita Karana & Banjar Stewardship',
    ]) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(screen.getByText(/without a 20–30% commission cut leaving the island/i)).toBeInTheDocument();
    expect(screen.getByText(/Digital Waiver system/i)).toBeInTheDocument();
    expect(screen.queryByText(/100% of money goes to charity/i)).not.toBeInTheDocument();
  });

  it('renders licensed credentials with a verified field photo', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.getByRole('heading', { name: /Licensed Operations & Safety Credentials/i })).toBeInTheDocument();
    for (const title of ['Registered Bali Entity', 'Gianyar Dispatch & Fleet', 'Transparent Logistics']) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(screen.getByAltText(/BaliWild local guides and fleet in the field/i)).toBeInTheDocument();
  });

  it('renders the localised comparison with a clickable mailto link', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.getByRole('heading', { name: /Book Direct vs\. Third-Party Resellers/i })).toBeInTheDocument();
    for (const aspect of ['Honest Direct Pricing', 'On-Ground Ubud Support', 'Flexible Trip Logistics']) {
      expect(screen.getByRole('heading', { name: aspect })).toBeInTheDocument();
    }
    expect(screen.getAllByText(/BaliWild · Direct/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(/Third-Party Platforms/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/Self-Drive \(Meet at Basecamp\)/i)).toBeInTheDocument();

    // support@baliwild.com is a clickable mailto link
    const supportLinks = screen.getAllByRole('link', { name: /support@baliwild.com/i });
    expect(supportLinks.length).toBeGreaterThanOrEqual(1);
    expect(supportLinks[0]).toHaveAttribute('href', 'mailto:support@baliwild.com');

    const breakdown = screen.getByRole('link', { name: /See exact IDR\/USD price breakdown/i });
    expect(breakdown).toHaveAttribute('href', '/why-book-direct');
  });

  it('renders the closing CTA to /experiences', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    const cta = screen.getByRole('link', { name: /Explore Guided Adventures/i });
    expect(cta).toHaveAttribute('href', '/experiences');
  });
});

describe('AboutPage — Indonesian locale', () => {
  it('renders a complete Indonesian translation with no English leaks', async () => {
    window.localStorage.setItem('baliwild_locale', 'id');
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Setiap Petualangan Yang Anda Pesan Membantu Menjaga Budaya/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/HOSPITALITAS LOKAL BERKELANJUTAN • GIANYAR, BALI/i)).toBeInTheDocument();
    expect(screen.getByText(/BAGAIMANA BALIWILD BERMULA/i)).toBeInTheDocument();
    expect(screen.getByText(/Pesan Petualangan Bertemu Lokal →/i)).toBeInTheDocument();
    expect(screen.queryByText(/SUSTAINABLE LOCAL HOSPITALITY • GIANYAR, BALI/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/HOW BALIWILD BEGAN/i)).not.toBeInTheDocument();
    window.localStorage.removeItem('baliwild_locale');
  });
});

describe('SiteFooter — Company navigation', () => {
  it('links to the About page', () => {
    render(<SiteFooter />);

    expect(screen.getByRole('heading', { name: /^Company$/i })).toBeInTheDocument();

    const company = screen.getByRole('heading', { name: /^Company$/i }).parentElement;
    expect(company).not.toBeNull();

    const link = within(company as HTMLElement).getByRole('link', { name: /Our Story & Local Impact/i });
    expect(link).toHaveAttribute('href', '/about');
  });
});