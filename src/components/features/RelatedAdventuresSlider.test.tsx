import { fireEvent, render, screen, within } from '@testing-library/react';
import { RelatedAdventuresSlider } from './RelatedAdventuresSlider';
import type { VentureItem } from '@/types/venture';

jest.mock('@/components/ui/VentureCard', () => ({
  VentureCard: ({
    venture,
    eager,
  }: {
    venture: { title: string };
    eager?: boolean;
  }) => (
    <div data-testid={`card-${venture.title}`} data-eager={eager ? 'true' : 'false'}>
      {venture.title}
    </div>
  ),
}));

const items = Array.from({ length: 10 }, (_, index) =>
  ({ id: `v-${index}`, title: `Adventure ${index + 1}`, slug: `adventure-${index + 1}` }) as VentureItem
);

describe('RelatedAdventuresSlider', () => {
  it('renders the header link and ten mobile cards in a scroll-snap rail', () => {
    render(<RelatedAdventuresSlider items={items} />);

    expect(screen.getByRole('heading', { name: 'More adventures to explore' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore all adventures/i })).toHaveAttribute(
      'href',
      '/explore'
    );

    const rail = screen.getByTestId('related-mobile-rail');
    expect(rail.className).toContain('snap-x');
    expect(rail.className).toContain('snap-mandatory');
    expect(within(rail).getAllByTestId(/^card-Adventure/)).toHaveLength(10);
    // Only the first card is eager; slots 2-10 lazy-load their images.
    expect(within(rail).getByTestId('card-Adventure 1')).toHaveAttribute('data-eager', 'true');
    expect(within(rail).getByTestId('card-Adventure 10')).toHaveAttribute('data-eager', 'false');
  });

  it('shows four desktop cards per slide with accessible arrow controls', () => {
    render(<RelatedAdventuresSlider items={items} />);

    const grid = screen.getByTestId('related-desktop-grid');
    expect(grid.className).toContain('md:grid-cols-4');
    expect(grid.className).not.toContain('lg:grid-cols-5');
    expect(within(grid).getAllByTestId(/^card-Adventure/)).toHaveLength(4);
    expect(within(grid).getByTestId('card-Adventure 1')).toBeInTheDocument();

    const next = screen.getByRole('button', { name: 'Next adventures' });
    const prev = screen.getByRole('button', { name: 'Previous adventures' });
    expect(prev).toBeDisabled();
    expect(next).toBeEnabled();

    fireEvent.click(next);

    expect(within(grid).getByTestId('card-Adventure 5')).toBeInTheDocument();
    expect(within(grid).queryByTestId('card-Adventure 1')).not.toBeInTheDocument();
    expect(prev).toBeEnabled();
    // 10 items / 4 per slide = 3 slides, so still not on the last one.
    expect(next).toBeEnabled();

    fireEvent.click(next);
    expect(within(grid).getByTestId('card-Adventure 9')).toBeInTheDocument();
    expect(next).toBeDisabled();
  });

  it('navigates both slides with the keyboard', () => {
    render(<RelatedAdventuresSlider items={items} />);

    const grid = screen.getByTestId('related-desktop-grid');
    fireEvent.keyDown(grid, { key: 'ArrowRight' });
    expect(within(grid).getByTestId('card-Adventure 6')).toBeInTheDocument();

    fireEvent.keyDown(grid, { key: 'ArrowLeft' });
    expect(within(grid).getByTestId('card-Adventure 1')).toBeInTheDocument();
  });

  it('clips horizontal overflow at the section wrapper', () => {
    const { container } = render(<RelatedAdventuresSlider items={items} />);
    expect(container.querySelector('section')?.className).toContain('overflow-x-hidden');
  });
});
