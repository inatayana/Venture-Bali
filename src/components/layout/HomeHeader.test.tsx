import { render, screen } from '@testing-library/react';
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

describe('HomeHeader', () => {
  it('renders a visible sticky banner at the top', () => {
    render(<HomeHeader />, { wrapper: Providers });
    const banner = screen.getByRole('banner');
    expect(banner).toHaveClass('sticky');
    expect(banner).toHaveClass('top-0');
  });

  it('does not duplicate the mobile catalogue filter button', () => {
    render(<HomeHeader />, { wrapper: Providers });
    expect(screen.queryByRole('button', { name: /open filters/i })).not.toBeInTheDocument();
  });
});
