import { render, screen, within } from '@testing-library/react';
import AboutPage from './page';
import { SiteFooter } from '@/components/layout/SiteFooter';

// The shared desktop header owns router/search contexts; this page test only
// asserts the About content, so render a neutral stub in its place.
jest.mock('@/components/layout/GlobalDesktopHeader', () => ({
  GlobalDesktopHeader: () => <div />,
}));

describe('AboutPage — Our Local Story & Impact', () => {
  it('renders the hero headline and local-ownership subheadline', () => {
    render(<AboutPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Bali-Owned & Operated\. Built by Locals, Guided with Heart\./i,
      })
    ).toBeInTheDocument();

    // §5.1: commission figures stay out of the hero — only verifiable
    // ownership/licensing claims belong here.
    expect(screen.queryByText(/GetYourGuide & Klook 30%/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Viator 25%/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Airbnb Experiences 20%/i)).not.toBeInTheDocument();
    expect(screen.getByText(/PT Natayana Bali Tours/i)).toBeInTheDocument();
    expect(screen.getByText(/100% Bali-owned · Licensed & insured locally/i)).toBeInTheDocument();
    expect(screen.getAllByText(/baliwild\.com/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renders the three impact pillars', () => {
    render(<AboutPage />);

    expect(screen.getByRole('heading', { name: /Direct Local Livelihoods/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Safety & Gear Reinvestment/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tri Hita Karana Commitment/i })).toBeInTheDocument();

    expect(screen.getAllByText(/Tri Hita Karana/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Digital Waiver/i)).toBeInTheDocument();
  });

  it('renders the transparent BaliWild vs foreign OTA comparison', () => {
    render(<AboutPage />);

    expect(screen.getByText(/Book direct with BaliWild vs\. foreign OTA platforms/i)).toBeInTheDocument();

    for (const aspect of ['Harga', 'Dukungan Operasional', 'Fleksibilitas Logistik']) {
      expect(screen.getByRole('heading', { name: aspect })).toBeInTheDocument();
    }

    expect(screen.getAllByText(/BaliWild · Direct/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(/Foreign OTA/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/Self-Drive/i)).toBeInTheDocument();
  });

  it('renders the closing CTA to /explore', () => {
    render(<AboutPage />);

    const cta = screen.getByRole('link', { name: /Explore Guided Adventures/i });
    expect(cta).toHaveAttribute('href', '/explore');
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