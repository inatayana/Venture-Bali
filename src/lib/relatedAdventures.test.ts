import { mockExperiences } from '@/data/mockExperiences';
import { rankRelatedAdventures } from './relatedAdventures';
import type { VentureItem } from '@/types/venture';

const base = mockExperiences[0];

function makeVenture(overrides: Partial<VentureItem>): VentureItem {
  return { ...base, ...overrides } as VentureItem;
}

const current = makeVenture({
  id: 'current',
  location: 'Ubud',
  category: 'ATV',
  rating: 4.8,
});

describe('rankRelatedAdventures', () => {
  it('excludes the current venture, unavailable ventures and duplicates', () => {
    const candidates = [
      makeVenture({ id: 'a', location: 'Ubud', category: 'ATV', rating: 4.7 }),
      makeVenture({ id: 'a', location: 'Ubud', category: 'ATV', rating: 4.7 }), // duplicate
      makeVenture({ id: 'current', location: 'Ubud', category: 'ATV', rating: 5 }),
      makeVenture({ id: 'b', location: 'Ubud', category: 'ATV', isAvailable: false, rating: 5 }),
    ];

    const result = rankRelatedAdventures(current, candidates);

    expect(result.map((item) => item.id)).toEqual(['a']);
  });

  it('ranks same corridor first, even when the category differs', () => {
    const candidates = [
      makeVenture({ id: 'far-same-category', location: 'Nusa Dua', category: 'ATV', rating: 5 }),
      makeVenture({ id: 'gianyar', location: 'Gianyar', category: 'Rafting', rating: 4.1 }),
    ];

    expect(rankRelatedAdventures(current, candidates).map((item) => item.id)).toEqual([
      'gianyar',
      'far-same-category',
    ]);
  });

  it('uses category second when the area score is equal', () => {
    const candidates = [
      makeVenture({ id: 'other-area-same-category', location: 'Nusa Dua', category: 'ATV', rating: 4.9 }),
      makeVenture({ id: 'other-area-other-category', location: 'Kuta', category: 'Rafting', rating: 5 }),
      makeVenture({ id: 'same-area-other-category', location: 'Ubud', category: 'Rafting', rating: 4.0 }),
    ];

    expect(rankRelatedAdventures(current, candidates).map((item) => item.id)).toEqual([
      'same-area-other-category',
      'other-area-same-category',
      'other-area-other-category',
    ]);
  });

  it('falls back to rating then review count to fill remaining slots', () => {
    const candidates = [
      makeVenture({ id: 'low', location: 'Kuta', category: 'Rafting', rating: 4.0, reviewCount: 10 }),
      makeVenture({ id: 'high-reviews', location: 'Kuta', category: 'Rafting', rating: 4.8, reviewCount: 50 }),
      makeVenture({ id: 'high-rating', location: 'Kuta', category: 'Rafting', rating: 4.9, reviewCount: 5 }),
    ];

    expect(rankRelatedAdventures(current, candidates).map((item) => item.id)).toEqual([
      'high-rating',
      'high-reviews',
      'low',
    ]);
  });

  it('returns at most ten distinct active adventures', () => {
    const candidates = Array.from({ length: 12 }, (_, index) =>
      makeVenture({
        id: `v-${index}`,
        location: index % 2 === 0 ? 'Ubud' : 'Kuta',
        category: index % 3 === 0 ? 'ATV' : 'Rafting',
        rating: 4 + index / 100,
      })
    );

    const result = rankRelatedAdventures(current, candidates);
    expect(result).toHaveLength(10);
    expect(new Set(result.map((item) => item.id)).size).toBe(10);
    expect(result.every((item) => item.isAvailable && item.id !== current.id)).toBe(true);
  });
});

describe('getRelatedAdventures', () => {
  it('skips Prisma entirely when DATABASE_URL is not configured', async () => {
    const findMany = jest.fn();
    jest.resetModules();
    jest.doMock('@/lib/prisma', () => ({
      isDatabaseConfigured: () => false,
      prisma: { venture: { findMany } },
    }));

    const { getRelatedAdventures: fetchRelated } = await import('./relatedAdventures');
    const result = await fetchRelated(current);

    expect(findMany).not.toHaveBeenCalled();
    expect(result.length).toBeGreaterThan(0);
    expect(result.length).toBeLessThanOrEqual(10);
    expect(result.every((item) => item.id !== current.id)).toBe(true);
    jest.dontMock('@/lib/prisma');
  });

  it('falls back to the offline catalogue when the database is unavailable', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const findMany = jest.fn().mockRejectedValue(new Error('database down'));
    jest.resetModules();
    jest.doMock('@/lib/prisma', () => ({
      isDatabaseConfigured: () => true,
      prisma: { venture: { findMany } },
    }));

    const { getRelatedAdventures: fetchRelated } = await import('./relatedAdventures');
    const result = await fetchRelated(current);

    expect(result.length).toBeGreaterThan(0);
    expect(result.length).toBeLessThanOrEqual(10);
    expect(result.every((item) => item.id !== current.id)).toBe(true);
    errorSpy.mockRestore();
    jest.dontMock('@/lib/prisma');
  });
});
