import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BlogIndexClient, type BlogCard } from '@/components/blog/BlogIndexClient';

const ARTICLES: BlogCard[] = [
  {
    id: '1',
    slug: 'ubud-atv-rice-terraces',
    title: 'Ubud ATV Ride Through Rice Terraces',
    excerpt: 'A first-timer ATV route with safety tips and meeting points.',
    categoryKey: 'atv',
    categoryLabel: 'ATV',
    readTime: 6,
    dateLabel: '5 Dec 2026',
    image: '/images/bali-wild-jambe1.jpg',
  },
  {
    id: '2',
    slug: 'ayung-rafting-guide',
    title: 'Ayung River Rafting Guide',
    excerpt: 'Rapids, safety prep and what to bring for the Ayung.',
    categoryKey: 'rafting',
    categoryLabel: 'Rafting',
    readTime: 8,
    dateLabel: '2 Dec 2026',
    image: '/images/bali-wild-adv-tubing-1.jpg',
  },
  {
    id: '3',
    slug: 'river-tubing-tips',
    title: 'River Tubing Safety Tips',
    excerpt: 'Stay safe on the water with these local tips.',
    categoryKey: 'tubing',
    categoryLabel: 'River Tubing',
    readTime: 5,
    dateLabel: '28 Nov 2026',
    image: '/images/bali-wild-adv-tubing-2.jpg',
  },
];

describe('BlogIndexClient', () => {
  it('renders the editorial header, trust strip and conversion banner', () => {
    render(<BlogIndexClient articles={ARTICLES} />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Bali Adventure Guides & Field Notes/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Field Notes & Local Guides/i)).toBeInTheDocument();
    expect(screen.getByText(/Field-Tested by Local Guides/i)).toBeInTheDocument();
    expect(screen.getByText(/Updated for 2026 Routes/i)).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /Explore All Guided Adventures/i })
    ).toHaveAttribute('href', '/experiences');
  });

  it('renders the latest article as a featured guide with a cover image', () => {
    render(<BlogIndexClient articles={ARTICLES} />);

    expect(screen.getByText(/Featured Guide/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Ubud ATV Ride Through Rice Terraces/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read Full Guide/i })).toHaveAttribute(
      'href',
      '/blog/ubud-atv-rice-terraces'
    );

    // Featured + grid cards all carry a cover image (zero text-only cards).
    expect(screen.getAllByRole('img').length).toBeGreaterThanOrEqual(ARTICLES.length);
  });

  it('filters the grid by category pill', async () => {
    const user = userEvent.setup();
    render(<BlogIndexClient articles={ARTICLES} />);

    await user.click(screen.getByRole('tab', { name: 'Rafting' }));

    expect(
      screen.getByRole('heading', { name: /Ayung River Rafting Guide/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /Ubud ATV Ride Through Rice Terraces/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /River Tubing Safety Tips/i })
    ).not.toBeInTheDocument();
    // Featured showcase is hidden while a filter is active.
    expect(screen.queryByText(/Featured Guide/i)).not.toBeInTheDocument();
  });

  it('filters the grid by search query', async () => {
    const user = userEvent.setup();
    render(<BlogIndexClient articles={ARTICLES} />);

    await user.type(screen.getByRole('searchbox', { name: /Search guides/i }), 'tubing');

    expect(
      screen.getByRole('heading', { name: /River Tubing Safety Tips/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /Ayung River Rafting Guide/i })
    ).not.toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup();
    render(<BlogIndexClient articles={ARTICLES} />);

    await user.type(screen.getByRole('searchbox', { name: /Search guides/i }), 'zzzz-no-match');

    expect(screen.getByText(/No guides found/i)).toBeInTheDocument();
  });

  it('renders a category label and reading time on each card', () => {
    render(<BlogIndexClient articles={ARTICLES} />);

    // The first article is the featured showcase; assert against a grid card.
    const raftingCard = screen.getByRole('heading', { name: /Ayung River Rafting Guide/i })
      .closest('article') as HTMLElement;
    expect(within(raftingCard).getByText(/By BaliWild Field Team/i)).toBeInTheDocument();
    expect(within(raftingCard).getByText(/8 min read/i)).toBeInTheDocument();
  });
});