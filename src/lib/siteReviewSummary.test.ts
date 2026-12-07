import { getSiteReviewSummary } from './siteReviewSummary';

const mockAggregate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    review: {
      aggregate: (...args: unknown[]) => mockAggregate(...args),
    },
  },
}));

beforeEach(() => {
  mockAggregate.mockReset();
});

describe('getSiteReviewSummary', () => {
  it('only counts approved reviews and rounds the average to one decimal', async () => {
    mockAggregate.mockResolvedValue({ _avg: { rating: 4.76 }, _count: { _all: 12 } });

    await expect(getSiteReviewSummary()).resolves.toEqual({
      reviewCount: 12,
      averageRating: 4.8,
    });
    expect(mockAggregate).toHaveBeenCalledWith({
      where: { isApproved: true },
      _avg: { rating: true },
      _count: { _all: true },
    });
  });

  it('returns null when there are no approved reviews', async () => {
    mockAggregate.mockResolvedValue({ _avg: { rating: null }, _count: { _all: 0 } });
    await expect(getSiteReviewSummary()).resolves.toBeNull();
  });

  it('returns null instead of inventing a rating when the DB is unavailable', async () => {
    mockAggregate.mockRejectedValue(new Error('database down'));
    await expect(getSiteReviewSummary()).resolves.toBeNull();
  });
});
