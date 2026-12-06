import { render, screen } from '@testing-library/react';
import { ExperiencesCatalogue } from '@/components/features/ExperiencesCatalogue';
import { ExploreFiltersProvider } from '@/components/features/ExploreFiltersProvider';
import type { VentureItem } from '@/types/venture';

function makeVentures(n: number): VentureItem[] {
  return Array.from({ length: n }, (_, i) =>
    ({
      id: `v-${i}`,
      slug: `venture-${i}`,
      title: `Adventure ${i + 1}`,
      category: 'ATV',
      difficulty: 'easy',
      location: 'Ubud',
      durationHours: 2,
      reviewCount: 0,
      rating: 0,
      priceIdr: 350000,
      listPriceIdr: 350000,
      promoPriceIdr: null,
      isAvailable: true,
      imageUrl: '/images/atv-ubud.svg',
    } as unknown as VentureItem)
  );
}

function renderCatalogue(n: number) {
  return render(
    <ExploreFiltersProvider>
      <ExperiencesCatalogue
        ventures={makeVentures(n)}
        query=""
        sort="popular"
        sortUrls={{ popular: '/experiences' }}
        category={null}
        popularCategoryLinks={[]}
      />
    </ExploreFiltersProvider>
  );
}

describe('ExperiencesCatalogue extras', () => {
  it('renders quick filter toggles (Self-Drive, Half-Day, Family Friendly)', () => {
    renderCatalogue(9);
    expect(screen.getByRole('button', { name: /Self-Drive/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Half-Day/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Family Friendly/i })).toBeInTheDocument();
  });

  it('appends a Local Concierge card to balance an incomplete bottom row (9 items)', () => {
    renderCatalogue(9);
    expect(screen.getByText(/Local Trip Concierge/i)).toBeInTheDocument();
  });

  it('does not append the concierge card when the row is complete (8 items)', () => {
    renderCatalogue(8);
    expect(screen.queryByText(/Local Trip Concierge/i)).not.toBeInTheDocument();
  });
});