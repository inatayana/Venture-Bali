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

export interface CalculatorActivity {
  slug: string;
  title: string;
  priceIdr: number;
  listPriceIdr?: number;
  priceTiers: readonly PriceTier[];
}

interface CalculatorProps {
  /** Real catalogue activities offered in the activity selector. */
  activities?: readonly CalculatorActivity[];
  /** Fallback per-guest price when the experience has no group-size tiers. */
  basePriceIdr: number;
  listPriceIdr?: number;
  /** Real group-size bands from the selected catalogue variant. */
  priceTiers?: readonly PriceTier[];
  activityName: string;
}

/**
 * ONE interactive price & impact calculator.
 *
 * The guest pays the same price everywhere; each channel's commission is
 * deducted from that payment before it reaches Bali. Third-party channels are
 * shown as industry categories — never as brand names.
 */
export function PriceCalculator({
  activities,
  basePriceIdr,
  listPriceIdr,
  priceTiers,
  activityName,
}: CalculatorProps) {
  const available = useMemo<readonly CalculatorActivity[]>(
    () =>
      activities?.length
        ? activities
        : [
            {
              slug: 'sample',
              title: activityName,
              priceIdr: basePriceIdr,
              listPriceIdr,
              priceTiers: priceTiers ?? [],
            },
          ],
    [activities, activityName, basePriceIdr, listPriceIdr, priceTiers]
  );

  const [selectedSlug, setSelectedSlug] = useState(available[0]?.slug ?? 'sample');
  const [pax, setPax] = useState(2);
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');

  const selected =
    available.find((activity) => activity.slug === selectedSlug) ?? available[0];

  const pricePerPaxIdr = resolveTierPricePerPax(pax, selected?.priceTiers, selected?.priceIdr ?? basePriceIdr);

  const calculations = useMemo(() => {
    const guestPaysIdr = resolveGuestTotalIdr(pax, selected?.priceTiers, selected?.priceIdr ?? basePriceIdr);
    return COMMISSION_COMPARISON.map((channel) => {
      const platformFeeIdr = Math.round(guestPaysIdr * (channel.commissionPct / 100));
      const staysInBaliIdr = guestPaysIdr - platformFeeIdr;
      return { ...channel, guestPaysIdr, platformFeeIdr, staysInBaliIdr };
    });
  }, [basePriceIdr, pax, selected]);

  const baliWild = calculations.find((row) => row.commissionPct === 0);
  const highestFee = calculations.reduce(
    (max, row) => (row.platformFeeIdr > max.platformFeeIdr ? row : max),
    calculations[0]
  );

  // Direct first, then the other channels from highest to lowest fee.
  const ordered = baliWild
    ? [baliWild, ...calculations.filter((row) => row.commissionPct !== 0)]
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
    gapLabel: row.commissionPct === 0 ? 'Rp 0' : `−${formatPrice(row.platformFeeIdr)}`,
    isDirect: row.commissionPct === 0,
  }));

  return (
    <section
      id="calculator"
      className="scroll-mt-24 rounded-2xl bg-neutral-50 p-6 dark:bg-neutral-900 lg:p-8"
      aria-labelledby="calculator-title"
    >
      <h2 id="calculator-title" className="font-heading text-center text-2xl font-bold mb-2 lg:text-3xl">
        What You Pay vs What Stays in Bali
      </h2>
      <p className="mb-6 text-center text-sm text-neutral-600 dark:text-neutral-300">
        Same activity, same price you pay — the difference is how much reaches Bali.
      </p>

      {/* Unified controls — activity · travellers · currency on one row */}
      <div className="mb-6 flex flex-col flex-wrap items-center justify-center gap-3 sm:flex-row">
        <div className="flex items-center gap-2">
          <label htmlFor="activity-select" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
            Activity:
          </label>
          <select
            id="activity-select"
            value={selected?.slug ?? 'sample'}
            onChange={(event) => setSelectedSlug(event.target.value)}
            className="min-h-[44px] max-w-[240px] rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand dark:border-white/20 dark:bg-neutral-950 dark:text-white"
          >
            {available.map((activity) => (
              <option key={activity.slug} value={activity.slug}>
                {activity.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="pax-select" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
            Travellers:
          </label>
          <select
            id="pax-select"
            value={pax}
            onChange={(event) => setPax(Number(event.target.value))}
            className="min-h-[44px] rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand dark:border-white/20 dark:bg-neutral-950 dark:text-white"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Adult' : 'Adults'}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2" role="group" aria-label="Display currency">
          {(['IDR', 'USD'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setCurrency(code)}
              aria-pressed={currency === code}
              className={`min-h-[44px] rounded-lg px-4 text-sm font-medium transition-colors ${
                currency === code
                  ? 'bg-brand-ink text-brand'
                  : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-white/10 dark:text-neutral-200'
              }`}
            >
              {code === 'IDR' ? 'IDR' : '≈ USD'}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
        Catalogue group-size tier: {formatPrice(pricePerPaxIdr)} / traveller for{' '}
        {pax} {pax === 1 ? 'adult' : 'adults'}
        {!selected?.priceTiers?.length ? ' (standard from-price fallback)' : ''}
        {selected?.listPriceIdr && selected.listPriceIdr > pricePerPaxIdr
          ? ` · list price ${formatPrice(selected.listPriceIdr)}`
          : ''}
        . Final price confirmed at checkout.
      </p>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-950 md:block">
        <table className="w-full text-left" role="table">
          <thead className="bg-brand-ink text-brand">
            <tr>
              <th className="px-4 py-3 font-semibold">Channel</th>
              <th className="px-4 py-3 text-right font-semibold">Fee</th>
              <th className="px-4 py-3 text-right font-semibold">You pay</th>
              <th className="px-4 py-3 text-right font-semibold">Stays in Bali</th>
              <th className="px-4 py-3 text-right font-semibold">Gap vs direct</th>
            </tr>
          </thead>
          <tbody>
            {ordered.map((row) => {
              const isDirect = row.commissionPct === 0;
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

      {baliWild && highestFee && (
        <div className="mt-6 rounded-xl border border-brand/40 bg-brand/10 p-4">
          <p className="text-center text-sm font-semibold text-brand-ink dark:text-brand sm:text-base">
            💚 With a direct booking, <span className="text-xl">{formatPrice(highestFee.platformFeeIdr)}</span> more of your payment stays in Bali.
          </p>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-neutral-500 dark:text-neutral-400">
        *Commission bands are owner-verified supplier data. BaliWild keeps an operational margin — no foreign OTA fee is taken from your booking.
      </p>

      {/* Refund policy notice */}
      <details className="group mt-6">
        <summary className="flex cursor-pointer items-center justify-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white">
          <span className="font-medium">Refund &amp; Reschedule Policy</span>
          <span className="transition-transform group-open:rotate-180" aria-hidden="true">▼</span>
        </summary>
        <div className="mt-3 space-y-2 rounded-xl bg-white p-4 text-sm text-neutral-700 dark:bg-neutral-950 dark:text-neutral-200">
          <div className="flex justify-between">
            <span>Cancelled at least 24 hours before</span>
            <span className="font-semibold text-brand-ink dark:text-brand">{REFUND_POLICY_SUMMARY.cancel24hPlus.refundPct}% refund</span>
          </div>
          <div className="flex justify-between">
            <span>Cancelled &lt;24 hours before</span>
            <span className="font-semibold text-red-600 dark:text-red-400">Non-refundable</span>
          </div>
          <div className="flex justify-between">
            <span>Reschedule at least 24 hours before</span>
            <span className="font-semibold text-brand-ink dark:text-brand">Free</span>
          </div>
          <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
            Policy per REFUND_POLICY.md v2. Guide already committed &lt;24h.
          </p>
        </div>
      </details>
    </section>
  );
}
