import { recalculateVentureRating } from './reviewRating';
import type { Prisma } from '@prisma/client';

const mockAggregate = jest.fn();
const mockVentureUpdate = jest.fn();

const mockTx = {
  review: { aggregate: mockAggregate },
  venture: { update: mockVentureUpdate },
} as unknown as Prisma.TransactionClient;

beforeEach(() => {
  mockAggregate.mockReset();
  mockVentureUpdate.mockReset();
});

describe('recalculateVentureRating', () => {
  it('leaves rating untouched when there are zero approved reviews', async () => {
    mockAggregate.mockResolvedValue({ _avg: { rating: null }, _count: { _all: 0 } });

    await recalculateVentureRating(mockTx, 'venture-1');

    expect(mockAggregate).toHaveBeenCalledWith({
      where: { ventureId: 'venture-1', isApproved: true },
      _avg: { rating: true },
      _count: { _all: true },
    });
    expect(mockVentureUpdate).not.toHaveBeenCalled();
  });

  it('computes 4.8★ average from genuine 5★ and 4★ reviews', async () => {
    // 4 reviews: 5, 5, 5, 4 → avg 4.75 → rounds to 4.8
    mockAggregate.mockResolvedValue({
      _avg: { rating: 4.75 },
      _count: { _all: 4 },
    });

    await recalculateVentureRating(mockTx, 'venture-1');

    expect(mockVentureUpdate).toHaveBeenCalledWith({
      where: { id: 'venture-1' },
      data: { rating: 4.8 },
    });
  });

  it('computes 4.9★ average from mostly 5★ with one 4★', async () => {
    // 10 reviews: 5×9 + 4×1 → avg 4.9
    mockAggregate.mockResolvedValue({
      _avg: { rating: 4.9 },
      _count: { _all: 10 },
    });

    await recalculateVentureRating(mockTx, 'venture-1');

    expect(mockVentureUpdate).toHaveBeenCalledWith({
      where: { id: 'venture-1' },
      data: { rating: 4.9 },
    });
  });

  it('excludes unapproved reviews from the average', async () => {
    mockAggregate.mockResolvedValue({
      _avg: { rating: 5 },
      _count: { _all: 1 },
    });

    await recalculateVentureRating(mockTx, 'venture-1');

    expect(mockAggregate).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ventureId: 'venture-1', isApproved: true } }),
    );
    expect(mockVentureUpdate).toHaveBeenCalledWith({
      where: { id: 'venture-1' },
      data: { rating: 5 },
    });
  });

  it('rounds to one decimal place', async () => {
    // 3 reviews: 5, 4, 3 → avg 4.0 exactly
    mockAggregate.mockResolvedValue({
      _avg: { rating: 4 },
      _count: { _all: 3 },
    });

    await recalculateVentureRating(mockTx, 'venture-1');

    expect(mockVentureUpdate).toHaveBeenCalledWith({
      where: { id: 'venture-1' },
      data: { rating: 4 },
    });
  });
});
