import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExperiencesMobileTopBar } from './ExperiencesMobileTopBar';
import { ExploreFiltersProvider } from './ExploreFiltersProvider';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/experiences',
  useSearchParams: () => new URLSearchParams(),
}));

function renderBar() {
  return render(
    <ExploreFiltersProvider>
      <input id="experiences-search" type="search" aria-label="Inline search" />
      <ExperiencesMobileTopBar />
    </ExploreFiltersProvider>
  );
}

describe('ExperiencesMobileTopBar', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('shows the solid wordmark and one filter trigger', () => {
    renderBar();
    expect(screen.getByRole('link', { name: /baliwild home/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open filters/i })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('focuses the shared inline search instead of opening a second search state', async () => {
    const user = userEvent.setup();
    renderBar();
    await user.click(screen.getByRole('button', { name: /search adventures/i }));
    expect(screen.getByRole('searchbox', { name: /inline search/i })).toHaveFocus();
  });

  it('opens the shared filter sheet', async () => {
    const user = userEvent.setup();
    renderBar();
    await user.click(screen.getByRole('button', { name: /open filters/i }));
    expect(screen.getByRole('button', { name: /open filters/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });
});
