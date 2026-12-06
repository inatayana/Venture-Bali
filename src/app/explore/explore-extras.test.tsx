import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  RecentlyViewedBar,
  recordRecentlyViewed,
  RECENTLY_VIEWED_KEY,
} from '@/components/features/RecentlyViewedBar';
import { ExploreIntentBar } from '@/components/features/ExploreIntentBar';
import { ExploreFiltersProvider } from '@/components/features/ExploreFiltersProvider';
import { VentureListCard } from '@/components/features/VentureListCard';
import type { VentureItem } from '@/types/venture';

function makeVenture(overrides: Partial<VentureItem> = {}): VentureItem {
  return {
    id: 'v-1',
    slug: 'ubud-atv',
    title: 'Ubud ATV Jungle Ride',
    category: 'ATV',
    durationHours: 2,
    reviewCount: 0,
    rating: 0,
    priceIdr: 350000,
    listPriceIdr: 350000,
    promoPriceIdr: null,
    isAvailable: true,
    imageUrl: '/images/atv-ubud.svg',
    ...overrides,
  } as VentureItem;
}

describe('RecentlyViewedBar', () => {
  beforeEach(() => window.localStorage.clear());

  it('is hidden when nothing has been viewed', () => {
    const { container } = render(<RecentlyViewedBar />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a compact rail after a product view is recorded', () => {
    recordRecentlyViewed({ id: 'v-1', slug: 'ubud-atv', title: 'Ubud ATV Jungle Ride', category: 'ATV' });

    render(<RecentlyViewedBar />);

    expect(screen.getByRole('heading', { name: /Continue exploring/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ubud ATV Jungle Ride/i })).toHaveAttribute(
      'href',
      '/experiences/v-1/ubud-atv'
    );
    expect(window.localStorage.getItem(RECENTLY_VIEWED_KEY)).toContain('v-1');
  });
});

describe('ExploreIntentBar', () => {
  it('renders quick intent chips and staying-area chips', () => {
    render(
      <ExploreFiltersProvider>
        <ExploreIntentBar />
      </ExploreFiltersProvider>
    );

    expect(screen.getByRole('button', { name: /Half-Day/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book Today, Go Today/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Transfer Included/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ubud' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All Areas' })).toBeInTheDocument();
  });

  it('turns on Transfer Included when a specific area is picked', async () => {
    const user = userEvent.setup();
    render(
      <ExploreFiltersProvider>
        <ExploreIntentBar />
      </ExploreFiltersProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Ubud' }));
    expect(screen.getByRole('button', { name: /Transfer Included/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});

describe('VentureListCard rating rule', () => {
  it('omits the rating row entirely when reviewCount === 0', () => {
    render(<VentureListCard venture={makeVenture({ reviewCount: 0 })} />);
    expect(screen.queryByText(/reviews/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/★ New|☆/)).not.toBeInTheDocument();
  });

  it('shows the rating only when real reviews exist', () => {
    render(<VentureListCard venture={makeVenture({ reviewCount: 12, rating: 5 })} />);
    expect(screen.getByText(/12 reviews/i)).toBeInTheDocument();
    expect(screen.getByText('5.0')).toBeInTheDocument();
  });
});