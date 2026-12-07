'use client';

import { useMemo, useState } from 'react';
import { COMMISSION_COMPARISON, REFUND_POLICY_SUMMARY } from '@/lib/publicFacts';
import { fallbackRate, formatCurrency } from '@/lib/fx';
import { resolveGuestTotalIdr, resolveTierPricePerPax } from '@/lib/priceTiers';
import type { PriceTier } from '@/types/venture';
import {
  MobileComparisonCards,
  type ComparisonCardRow,
} from '@/components/features/MobileComparisonCards';

interface CalculatorProps {
  /** Fallback per-guest price when the experience has no group-size tiers. */
  basePriceIdr: number;
  listPriceIdr?: number;
  /** Real group-size bands from the selected catalogue variant. */
  priceTiers?: readonly PriceTier[];
  activityName: string;
}

/**
 * The commission model matches BUSINESS_BLUEPRINT.md §1.4 and the comparison
 * table above: the guest pays the same price everywhere, and the OTA fee is
 * DEDUCTED from that payment before it reaches Bali. Nothing is added on top.
 */
export function PriceCalculator({
  basePriceIdr,
  listPriceIdr,
  priceTiers,
  activityName,
}: CalculatorProps) {
  const [pax, setPax] = useState(2);
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');

  const pricePerPaxIdr = resolveTierPricePerPax(pax, priceTiers, basePriceIdr);

  const calculations = useMemo(() => {
    const guestPaysIdr = resolveGuestTotalIdr(pax, priceTiers, basePriceIdr);
    return COMMISSION_COMPARISON.map((ota) => {
      const platformFeeIdr = Math.round(guestPaysIdr * (ota.commissionPct / 100));
      const staysInBaliIdr = guestPaysIdr - platformFeeIdr;
      return { ...ota, guestPaysIdr, platformFeeIdr, staysInBaliIdr };
    });
  }, [basePriceIdr, pax, priceTiers]);

  const baliWild = calculations.find((c) => c.platform === 'BaliWild (Direct)');
  const highestOta = calculations.reduce((max, c) =>
    c.platform !== 'BaliWild (Direct)' && c.platformFeeIdr > max.platformFeeIdr ? c : max,
    calculations[0]
  );

  // Direct first on every viewport, then the OTAs from highest to lowest fee.
  const ordered = baliWild
    ? [baliWild, ...calculations.filter((c) => c.platform !== 'BaliWild (Direct)')]
    : calculations;

  const formatPrice = (idr: number) =>
    currency === 'USD'
      ? formatCurrency(Math.round(idr / fallbackRate('USD')), 'USD')
      : formatCurrency(idr, 'IDR');

  const cardRows: ComparisonCardRow[] = ordered.map((row) => ({
    platform: row.platform,
    commissionPct: row.commissionPct,
    amountLabel: formatPrice(row.guestPaysIdr),
    staysLabel: formatPrice(row.staysInBaliIdr),
    gapLabel:
      row.platform === 'BaliWild (Direct)' ? 'Rp 0' : `−${formatPrice(row.platformFeeIdr)}`,
    isDirect: row.platform === 'BaliWild (Direct)',
  }));

  return (
    <section
      id="calculator"
      className="scroll-mt-24 rounded-2xl bg-neutral-50 p-6 dark:bg-neutral-900 lg:p-8"
      aria-labelledby="calculator-title"
    >
      <h2 id="calculator-title" className="font-heading text-2xl font-bold text-center mb-2 lg:text-3xl">
        Compare: {activityName}
      </h2>
      <p className="text-center text-sm text-neutral-600 dark:text-neutral-300 mb-1">
        Same activity, same price you pay — the difference is how much reaches Bali.
      </p>
      <p className="text-center text-xs text-neutral-500 dark:text-neutral-400 mb-6">
        Catalogue group-size tier: {formatPrice(pricePerPaxIdr)} / traveller for{' '}
        {pax} {pax === 1 ? 'adult' : 'adults'}
        {!priceTiers?.length ? ' (standard from-price fallback)' : ''}
        {listPriceIdr && listPriceIdr > pricePerPaxIdr
          ? ` · list price ${formatPrice(listPriceIdr)}`
          : ''}
        . Final price confirmed at checkout.
      </p>

      {/* Pax Selector */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <label htmlFor="pax-select" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
          Travellers:
        </label>
        <select
          id="pax-select"
          value={pax}
          onChange={(e) => setPax(Number(e.target.value))}
          className="min-h-[44px] px-4 py-2 rounded-lg border border-neutral-300 bg-white text-base text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand dark:border-white/20 dark:bg-neutral-950 dark:text-white"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'Adult' : 'Adults'}
            </option>
          ))}
        </select>
      </div>

      {/* Currency Toggle */}
      <div className="flex items-center justify-center gap-2 mb-6" role="group" aria-label="Display currency">
        <button
          type="button"
          onClick={() => setCurrency('IDR')}
          aria-pressed={currency === 'IDR'}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            currency === 'IDR'
              ? 'bg-brand-ink text-brand'
              : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-white/10 dark:text-neutral-200'
          }`}
        >
          IDR
        </button>
        <button
          type="button"
          onClick={() => setCurrency('USD')}
          aria-pressed={currency === 'USD'}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            currency === 'USD'
              ? 'bg-brand-ink text-brand'
              : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-white/10 dark:text-neutral-200'
          }`}
        >
          ≈ USD
        </button>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-950">
        <table className="w-full text-left" role="table">
          <thead className="bg-brand-ink text-brand">
            <tr>
              <th className="px-4 py-3 font-semibold">Platform</th>
              <th className="px-4 py-3 font-semibold text-right">Fee</th>
              <th className="px-4 py-3 font-semibold text-right">You pay</th>
              <th className="px-4 py-3 font-semibold text-right">Stays in Bali</th>
              <th className="px-4 py-3 font-semibold text-right">Gap vs direct</th>
            </tr>
          </thead>
          <tbody>
            {ordered.map((row) => {
              const isDirect = row.platform === 'BaliWild (Direct)';
              return (
                <tr
                  key={row.platform}
                  className={`border-t border-neutral-100 transition-colors dark:border-white/10 ${
                    isDirect ? 'bg-brand/10' : ''
                  }`}
                >
                  <td className="px-4 py-3 font-medium text-neutral-900 dark:text-white">
                    <span className={`inline-flex items-center gap-2 ${isDirect ? 'text-brand-ink dark:text-brand' : ''}`}>
                      {isDirect && <span className="text-lg" aria-hidden="true">🟢</span>}
                      {row.platform}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    <span className={isDirect ? 'text-brand-ink dark:text-brand' : 'text-red-600 dark:text-red-400'}>
                      {row.commissionPct}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-lg tabular-nums">
                    {formatPrice(row.guestPaysIdr)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatPrice(row.staysInBaliIdr)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {isDirect ? (
                      <span className="text-brand-ink dark:text-brand">Direct price</span>
                    ) : (
                      <span className="text-red-600 dark:text-red-400">
                        −{formatPrice(row.platformFeeIdr)}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <MobileComparisonCards rows={cardRows} />

      {/* Savings Highlight */}
      {baliWild && highestOta && (
        <div className="mt-6 p-4 rounded-xl bg-brand/10 border border-brand/40">
          <p className="text-center text-sm font-semibold text-brand-ink dark:text-brand sm:text-base">
            💚 With a direct booking, <span className="text-xl">{formatPrice(highestOta.platformFeeIdr)}</span> more of your payment stays in Bali.
          </p>
        </div>
      )}

      {/* Refund Policy Notice */}
      <details className="mt-6 group">
        <summary className="cursor-pointer flex items-center justify-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white">
          <span className="font-medium">Refund &amp; Reschedule Policy</span>
          <span className="transition-transform group-open:rotate-180" aria-hidden="true">▼</span>
        </summary>
        <div className="mt-3 p-4 bg-white rounded-xl space-y-2 text-sm text-neutral-700 dark:bg-neutral-950 dark:text-neutral-200">
          <div className="flex justify-between">
            <span>Cancelled at least 24 hours before</span>
            <span className="font-semibold text-brand-ink dark:text-brand">{REFUND_POLICY_SUMMARY.cancel24hPlus.refundPct}% refund</span>
          </div>
          <div className="flex justify-between">
            <span>{"Cancelled <24 hours before"}</span>
            <span className="font-semibold text-red-600 dark:text-red-400">Non-refundable</span>
          </div>
          <div className="flex justify-between">
            <span>Reschedule at least 24 hours before</span>
            <span className="font-semibold text-brand-ink dark:text-brand">Free</span>
          </div>
          <p className="text-neutral-500 text-xs mt-2 dark:text-neutral-400">
            {"Policy per REFUND_POLICY.md v2. Guide already committed <24h."}
          </p>
        </div>
      </details>
    </section>
  );
}
