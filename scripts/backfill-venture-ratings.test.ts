import { backfillVentureRatings } from './backfill-venture-ratings';
import { recalculateVentureRating } from '../src/lib/reviewRating';
import type { PrismaClient } from '@prisma/client';

jest.mock('../src/lib/reviewRating', () => ({
  recalculateVentureRating: jest.fn(),
}));

const mockRecalculate = jest.mocked(recalculateVentureRating);

type MockPrisma = {
  venture: {
    findMany: jest.Mock;
    findUnique: jest.Mock;
    update: jest.Mock;
  };
  review: {
    aggregate: jest.Mock;
  };
};

const mockPrisma: MockPrisma = {
  venture: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  review: {
    aggregate: jest.fn(),
  },
};

const baseVenture = {
  id: 'venture-1',
  title: 'ATV Adventure',
  rating: 5,
};

beforeEach(() => {
  jest.resetAllMocks();

  mockPrisma.venture.findMany.mockResolvedValue([baseVenture]);
  mockPrisma.venture.findUnique.mockResolvedValue({ rating: baseVenture.rating });
  mockPrisma.review.aggregate.mockResolvedValue({
    _avg: { rating: 5 },
    _count: { _all: 1 },
  });
  mockPrisma.venture.update.mockResolvedValue({ id: baseVenture.id, rating: 5 });
  mockRecalculate.mockResolvedValue(undefined);
});

describe('backfillVentureRatings', () => {
  it('calls recalculateVentureRating for every venture', async () => {
    await backfillVentureRatings(mockPrisma as unknown as PrismaClient);

    expect(mockPrisma.venture.findMany).toHaveBeenCalledWith({
      select: { id: true, title: true, rating: true },
      orderBy: { title: 'asc' },
    });
    expect(mockRecalculate).toHaveBeenCalledWith(mockPrisma, baseVenture.id);
  });

  it('updates venture rating when it changes', async () => {
    mockPrisma.venture.findUnique
      .mockResolvedValueOnce({ rating: 5 })
      .mockResolvedValueOnce({ rating: 4.8 });

    mockPrisma.venture.findMany.mockResolvedValue([
      { id: 'venture-1', title: 'ATV Adventure', rating: 5 },
      { id: 'venture-2', title: 'Rafting Adventure', rating: 4 },
    ]);
    mockRecalculate.mockResolvedValue(undefined);

    await backfillVentureRatings(mockPrisma as unknown as PrismaClient);

    expect(mockPrisma.venture.findUnique).toHaveBeenCalledTimes(2);
  });

  it('skips venture when rating does not change', async () => {
    mockPrisma.venture.findUnique.mockResolvedValue({ rating: 5 });

    await backfillVentureRatings(mockPrisma as unknown as PrismaClient);

    expect(mockPrisma.venture.findUnique).toHaveBeenCalledWith({
      where: { id: 'venture-1' },
      select: { rating: true },
    });
  });

  it('handles empty venture list gracefully', async () => {
    mockPrisma.venture.findMany.mockResolvedValue([]);

    await backfillVentureRatings(mockPrisma as unknown as PrismaClient);

    expect(mockRecalculate).not.toHaveBeenCalled();
  });
});
