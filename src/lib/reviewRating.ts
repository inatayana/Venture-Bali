/**
 * BaliWild — Venture rating synchronization
 * ------------------------------------------
 * Single source of truth for keeping `Venture.rating` in sync with the
 * approved reviews of that venture. Every mutation that can change the set
 * of approved reviews (verified booking submission, founding-guest invite,
 * admin approve/hide/delete) must call this inside the same Prisma
 * transaction so catalogue cards and rating sorts never drift from the PDP.
 *
 * Only `isApproved: true` reviews are counted. Unapproved, deleted or
 * suppressed reviews never contribute. When a venture has zero approved
 * reviews, the rating is left untouched (caller is responsible for the
 * catalogue seed default, normally 5.0).
 */

import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

/** Recompute `Venture.rating` and persist it, using the given transaction. */
export async function recalculateVentureRating(
  tx: Prisma.TransactionClient,
  ventureId: string,
): Promise<void> {
  const aggregate = await tx.review.aggregate({
    where: { ventureId, isApproved: true },
    _avg: { rating: true },
    _count: { _all: true },
  });

  const count = aggregate._count._all;
  const average = aggregate._avg.rating;

  // Default cleanly when there are no approved reviews: leave the existing
  // rating value (catalogue seed default or previous average) untouched.
  if (count === 0 || average === null) return;

  await tx.venture.update({
    where: { id: ventureId },
    data: { rating: Math.round(average * 10) / 10 },
  });
}

/** Convenience wrapper that runs outside a transaction (one-off scripts). */
export async function recalculateVentureRatingStandalone(ventureId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await recalculateVentureRating(tx, ventureId);
  });
}
