#!/usr/bin/env node --experimental-strip-types --disable-warning=MODULE_TYPELESS_PACKAGE_JSON
/**
 * BaliWild — Backfill Venture Ratings Script
 * ---------------------------------------------
 * Idempotent one-time (or repeatable) backfill that recomputes
 * `Venture.rating` from existing `isApproved: true` reviews for every
 * product in the database.
 *
 * Cleanly leaves `Venture.rating` untouched when a product has `0` approved
 * reviews (never seeds fake reviews — per Owner directive).
 *
 * Usage:
 *   npx tsx scripts/backfill-venture-ratings.ts
 *   # or via npm:
 *   npm run db:backfill-ratings
 */

import { PrismaClient } from '@prisma/client';
import { recalculateVentureRating } from '../src/lib/reviewRating';

const prisma = new PrismaClient();

export async function backfillVentureRatings(
  prismaClient: PrismaClient = prisma,
): Promise<void> {
  const ventures = await prismaClient.venture.findMany({
    select: { id: true, title: true, rating: true },
    orderBy: { title: 'asc' },
  });

  let updated = 0;
  let skipped = 0;

  for (const venture of ventures) {
    const previousRating = venture.rating;
    await recalculateVentureRating(prismaClient, venture.id);

    // Re-read to detect whether the rating actually changed.
    const updatedVenture = await prismaClient.venture.findUnique({
      where: { id: venture.id },
      select: { rating: true },
    });

    if (updatedVenture && updatedVenture.rating !== previousRating) {
      updated += 1;
      console.log(
        `  ↳ ${venture.title}: ${previousRating} → ${updatedVenture.rating}`,
      );
    } else {
      skipped += 1;
    }
  }

  console.log(
    `\n✓ Backfill complete: ${updated} updated, ${skipped} unchanged (${ventures.length} total ventures).`,
  );
}

// Only run when executed directly as a script, not when imported by tests.
if (process.argv[1]?.endsWith('backfill-venture-ratings.ts')) {
  backfillVentureRatings()
    .catch((error) => {
      console.error('❌ Backfill failed:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
