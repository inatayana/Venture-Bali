import { buildRefreshQueue } from './refreshQueue';

const NOW = new Date('2026-06-01T00:00:00.000Z');

describe('buildRefreshQueue', () => {
  it('orders by decay score descending', () => {
    const queue = buildRefreshQueue(
      [
        { url: '/blog/fresh', title: 'Fresh', contentType: 'ARTICLE', lastReviewedAt: '2026-05-30T00:00:00.000Z' },
        { url: '/blog/stale', title: 'Stale', contentType: 'ARTICLE', lastReviewedAt: '2025-01-01T00:00:00.000Z' },
      ],
      NOW
    );
    expect(queue[0].url).toBe('/blog/stale');
    expect(queue[0].decayScore).toBeGreaterThan(queue[1].decayScore);
  });

  it('flags a traffic drop in the reason', () => {
    const queue = buildRefreshQueue(
      [
        {
          url: '/blog/drop',
          title: 'Drop',
          contentType: 'ARTICLE',
          lastReviewedAt: '2026-05-30T00:00:00.000Z',
          trafficTrend28d: -0.25,
        },
      ],
      NOW
    );
    expect(queue[0].reason).toMatch(/traffic down/);
  });
});