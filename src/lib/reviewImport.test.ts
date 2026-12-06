import {
  importedReviewInputSchema,
  projectedAverage,
  ratingMixReminder,
  toDisplayPlatform,
  toStoredPlatform,
} from './reviewImport';

const valid = {
  ventureId: 'venture-1',
  guestName: 'Marta Novak',
  guestLocation: 'Ljubljana',
  rating: 5,
  comment: 'Our guide was patient and the sunrise view was worth every rupiah.',
  visitDate: '2026-10-14',
  originalPlatform: 'GetYourGuide' as const,
};

describe('imported review schema', () => {
  it('accepts genuine reviews from all four owner OTA accounts', () => {
    for (const originalPlatform of ['Viator', 'GetYourGuide', 'Tripadvisor', 'Airbnb'] as const) {
      expect(importedReviewInputSchema.parse({ ...valid, originalPlatform })).toMatchObject({
        originalPlatform,
      });
    }
  });

  it('rejects invalid ratings, dates and unknown platforms', () => {
    expect(importedReviewInputSchema.safeParse({ ...valid, rating: 6 }).success).toBe(false);
    expect(importedReviewInputSchema.safeParse({ ...valid, visitDate: '14-10-2026' }).success).toBe(false);
    expect(importedReviewInputSchema.safeParse({ ...valid, originalPlatform: 'Google' }).success).toBe(false);
    expect(importedReviewInputSchema.safeParse({ ...valid, comment: 'Great!' }).success).toBe(false);
  });
});

describe('platform labels', () => {
  it('round-trips every platform through the stored enum', () => {
    for (const platform of ['Viator', 'GetYourGuide', 'Tripadvisor', 'Airbnb'] as const) {
      expect(toDisplayPlatform(toStoredPlatform(platform))).toBe(platform);
    }
  });
});

describe('rating helpers', () => {
  it('projects the average after a batch is published', () => {
    expect(projectedAverage(4.8, 10, [5, 5])).toBe(4.8);
    expect(projectedAverage(0, 0, [5, 4])).toBe(4.5);
    expect(projectedAverage(0, 0, [])).toBe(0);
  });

  it('advises a natural mix when a five-star set reaches five reviews', () => {
    const reminder = ratingMixReminder(0, 0, [5, 5, 5, 5, 5]);
    expect(reminder).toMatch(/4\.8★–4\.9★/);
    expect(reminder).toMatch(/4★ reviews/);
    expect(reminder).toMatch(/never invent one/);
  });

  it('stays quiet below five reviews or when the average is already natural', () => {
    expect(ratingMixReminder(0, 0, [5, 5, 5, 5])).toBeNull();
    expect(ratingMixReminder(0, 0, [5, 5, 5, 5, 4])).toBeNull();
  });
});
