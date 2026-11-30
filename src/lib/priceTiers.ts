import type { PriceTier } from '@/types/venture';

/**
 * Group-size price lookup shared by the calculator and its tests.
 *
 * Catalogue tiers are selected by TOTAL paying guests. When an experience has
 * no tiers (or pax falls outside the last defined band), fall back to the
 * catalogue `priceIdr` × pax so the calculator never shows a made-up number.
 */

export function resolveTierPricePerPax(
  pax: number,
  tiers: readonly PriceTier[] | undefined,
  fallbackPriceIdr: number
): number {
  if (!tiers || tiers.length === 0) return fallbackPriceIdr;

  const exact = tiers.find((tier) => pax >= tier.minPax && pax <= tier.maxPax);
  if (exact) return exact.pricePerPax;

  // Treat the highest defined band as open-ended above its floor.
  const openEnded = tiers
    .filter((tier) => pax >= tier.minPax)
    .sort((a, b) => b.minPax - a.minPax)[0];

  return openEnded?.pricePerPax ?? fallbackPriceIdr;
}

export function resolveGuestTotalIdr(
  pax: number,
  tiers: readonly PriceTier[] | undefined,
  fallbackPriceIdr: number
): number {
  const guests = Math.max(1, pax);
  return resolveTierPricePerPax(guests, tiers, fallbackPriceIdr) * guests;
}
