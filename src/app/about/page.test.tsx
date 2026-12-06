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
  it('renders the hero with an all-English headline and grounded ownership copy', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Bali-Owned & Operated\. Built by Locals, Guided with Heart\./i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/OUR STORY, HERITAGE & LOCAL IMPACT/i)).toBeInTheDocument();
    expect(screen.getByText(/When you book directly on BaliWild/i)).toBeInTheDocument();
    expect(screen.getAllByText(/PT Natayana Bali Tours/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/100% Bali-owned · Licensed & insured locally/i)).toBeInTheDocument();
    expect(screen.getAllByText(/baliwild\.com/i).length).toBeGreaterThanOrEqual(1);
  });

  it('has zero mixed-language leaks in English mode', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.queryByText(/Saat Anda memesan langsung/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Harga jujur langsung/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Dukungan Operasional/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Fleksibilitas Logistik/i)).not.toBeInTheDocument();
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

  it('renders the localised Book Direct vs Third-Party Resellers comparison', () => {
    render(<AboutPage />, { wrapper: LocaleProvider });

    expect(screen.getByRole('heading', { name: /Book Direct vs\. Third-Party Resellers/i })).toBeInTheDocument();
    for (const aspect of ['Honest Direct Pricing', 'On-Ground Ubud Support', 'Flexible Trip Logistics']) {
      expect(screen.getByRole('heading', { name: aspect })).toBeInTheDocument();
    }
    expect(screen.getAllByText(/BaliWild · Direct/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(/Third-Party Platforms/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/Self-Drive \(Meet at Basecamp\)/i)).toBeInTheDocument();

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
        name: /Dimiliki & Dioperasikan Warga Bali\. Dibangun Warga Lokal, Dipandu dengan Hati\./i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/CERITA, WARISAN & DAMPAK LOKAL KAMI/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Harga Langsung yang Jujur/i })).toBeInTheDocument();
    expect(screen.queryByText(/OUR STORY, HERITAGE & LOCAL IMPACT/i)).not.toBeInTheDocument();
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
