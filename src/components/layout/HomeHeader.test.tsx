import { render, screen, act } from '@testing-library/react';
import { HomeHeader } from './HomeHeader';
import { LocaleProvider } from '@/components/locale/LocaleProvider';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { SearchProvider } from '@/components/search/SearchProvider';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: jest.fn(), push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <SearchProvider>{children}</SearchProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}

async function scrollTo(value: number) {
  Object.defineProperty(window, 'scrollY', {
    value,
    writable: true,
    configurable: true,
  });
  await act(async () => {
    window.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
}

/**
 * The shared desktop header is intentionally pinned to the top of the viewport:
 * hide-on-scroll was removed because its transform detached `top-0` and let the
 * header overlap lower sections (notably the /why-book-direct FAQ).
 */
describe('HomeHeader (pinned shared header)', () => {
  it('is sticky at the top with no scroll transform', () => {
    render(<HomeHeader />, { wrapper: Providers });
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('sticky', 'top-0', 'z-50');
    expect(header.className).not.toMatch(/translate-y-/);
  });

  it('stays pinned when scrolling down', async () => {
    render(<HomeHeader />, { wrapper: Providers });
    await scrollTo(200);
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('sticky', 'top-0');
    expect(header.className).not.toMatch(/translate-y-/);
  });

  it('does not duplicate the mobile catalogue filter button', () => {
    render(<HomeHeader />, { wrapper: Providers });
    expect(screen.queryByRole('button', { name: /open filters/i })).not.toBeInTheDocument();
  });
});
