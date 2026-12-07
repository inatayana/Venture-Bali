/**
 * Sitewide approved-review aggregate for public marketing pages.
 *
 * BRAND_GUIDELINES §5.1 forbids invented ratings. Callers must render a
 * numeric rating ONLY when this helper returns a summary (count > 0), and
 * should silently omit the claim when the database is unavailable or there
 * are no approved reviews yet.
 */

import { prisma } from '@/lib/prisma';

export interface SiteReviewSummary {
  reviewCount: number;
  averageRating: number;
}

export async function getSiteReviewSummary(): Promise<SiteReviewSummary | null> {
  try {
    const aggregate = await prisma.review.aggregate({
      where: { isApproved: true },
      _avg: { rating: true },
      _count: { _all: true },
    });

    const reviewCount = aggregate._count._all;
    const average = aggregate._avg.rating;
    if (reviewCount === 0 || average === null) return null;

    return {
      reviewCount,
      averageRating: Math.round(average * 10) / 10,
    };
  } catch {
    // Demo/offline builds have no database — never invent a rating.
    return null;
  }
}
