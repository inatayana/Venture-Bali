import type { VentureItem } from '@/types/venture';
import {
  categoryFromArticle,
  coverForCategory,
  filterActiveProducts,
  readingTimeMinutes,
  DEFAULT_COVER,
} from './blogProducts';

function venture(overrides: Partial<VentureItem>): VentureItem {
  return {
    id: 'v1',
    slug: 'v1',
    title: 'V1',
    category: 'River Tubing',
    isAvailable: true,
    priceIdr: 350000,
    rating: 4.8,
    reviewCount: 10,
    location: 'Ubud',
    durationHours: 2,
    imageUrl: '/images/x.svg',
    ...overrides,
  } as VentureItem;
}

describe('filterActiveProducts', () => {
  it('keeps only bookable (isAvailable === true) products', () => {
    const items = [
      venture({ id: 'a', isAvailable: true }),
      venture({ id: 'b', isAvailable: false }),
      venture({ id: 'c', isAvailable: true }),
    ];
    expect(filterActiveProducts(items).map((v) => v.id)).toEqual(['a', 'c']);
  });

  it('returns an empty list when nothing is active', () => {
    expect(filterActiveProducts([venture({ id: 'x', isAvailable: false })])).toEqual([]);
  });
});

describe('categoryFromArticle', () => {
  it('prefers the linked venture category', () => {
    expect(
      categoryFromArticle({ slug: 'anything', tags: ['Cycling'], venture: { category: 'Rafting' } })
    ).toBe('Rafting');
  });

  it('falls back to a tag/slug keyword match', () => {
    expect(categoryFromArticle({ slug: 'ubud-pakerisan-tubing', tags: [] })).toBe('River Tubing');
    expect(categoryFromArticle({ slug: 'x', tags: ['snorkeling'] })).toBe('Snorkeling');
  });

  it('returns null when no category matches (caller falls back)', () => {
    expect(categoryFromArticle({ slug: 'generic-story', tags: [] })).toBeNull();
  });
});

describe('coverForCategory', () => {
  it('maps known categories to real photos', () => {
    expect(coverForCategory('Cycling')).toContain('.jpg');
  });
  it('falls back to the default photo', () => {
    expect(coverForCategory(null)).toBe(DEFAULT_COVER);
    expect(coverForCategory('Unknown')).toBe(DEFAULT_COVER);
  });
});

describe('readingTimeMinutes', () => {
  it('computes a minimum of 3 minutes', () => {
    expect(readingTimeMinutes('')).toBe(5);
    expect(readingTimeMinutes('one two three')).toBe(3);
  });
});