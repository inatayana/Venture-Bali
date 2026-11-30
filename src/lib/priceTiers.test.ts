import { resolveGuestTotalIdr, resolveTierPricePerPax } from './priceTiers';
import type { PriceTier } from '@/types/venture';

const ATV_TIERS: readonly PriceTier[] = [
  { minPax: 1, maxPax: 1, pricePerPax: 550000 },
  { minPax: 2, maxPax: 2, pricePerPax: 450000 },
  { minPax: 3, maxPax: 4, pricePerPax: 420000 },
  { minPax: 5, maxPax: 10, pricePerPax: 380000 },
];

describe('resolveTierPricePerPax', () => {
  it.each([
    [1, 550000],
    [2, 450000],
    [3, 420000],
    [4, 420000],
    [5, 380000],
    [10, 380000],
  ])('uses the catalogue tier for %i travellers', (pax, expected) => {
    expect(resolveTierPricePerPax(pax, ATV_TIERS, 800000)).toBe(expected);
  });

  it('extends the highest band above its floor', () => {
    expect(resolveTierPricePerPax(12, ATV_TIERS, 800000)).toBe(380000);
  });

  it('falls back to priceIdr when tiers are missing', () => {
    expect(resolveTierPricePerPax(2, undefined, 400000)).toBe(400000);
    expect(resolveTierPricePerPax(2, [], 400000)).toBe(400000);
  });
});

describe('resolveGuestTotalIdr', () => {
  it.each([
    [1, 550000],
    [2, 900000],
    [3, 1260000],
    [5, 1900000],
  ])('totals %i travellers at the exact tier price', (pax, expected) => {
    expect(resolveGuestTotalIdr(pax, ATV_TIERS, 800000)).toBe(expected);
  });

  it('falls back to priceIdr × pax without tiers', () => {
    expect(resolveGuestTotalIdr(3, undefined, 400000)).toBe(1200000);
  });
});
