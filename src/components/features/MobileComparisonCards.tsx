import { cn } from '@/utils/cn';

export interface ComparisonCardRow {
  platform: string;
  commissionPct: number;
  /** Total the guest pays, already formatted. */
  amountLabel: string;
  /** Amount that reaches the local operator, already formatted. */
  staysLabel: string;
  /** Red gap versus booking direct, already formatted. */
  gapLabel: string;
  isDirect: boolean;
}

interface MobileComparisonCardsProps {
  rows: readonly ComparisonCardRow[];
}

/**
 * Mobile (<md) replacement for the wide comparison tables. No horizontal
 * scroll: BaliWild direct is always first, followed by each OTA with the
 * value lost to its commission shown in red.
 */
export function MobileComparisonCards({ rows }: MobileComparisonCardsProps) {
  return (
    <div className="md:hidden space-y-3" aria-label="Price comparison cards">
      {rows.map((row) => (
        <article
          key={row.platform}
          className={cn(
            'rounded-2xl border p-4',
            row.isDirect
              ? 'border-brand bg-brand/10 shadow-[0_0_0_1px_rgba(255,238,0,0.35)]'
              : 'border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900'
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-heading text-lg font-bold">
                {row.platform}
                {row.isDirect && <span className="ml-2 text-brand-ink dark:text-brand" aria-hidden="true">🟢</span>}
              </h3>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                {row.isDirect
                  ? 'Direct price from the local operator'
                  : `${row.commissionPct}% platform fee`}
              </p>
            </div>
            {row.isDirect && (
              <span className="shrink-0 rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-ink">
                100% Bali-Owned &amp; Operated
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline justify-between gap-3">
            <span className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              You pay
            </span>
            <span className="font-heading text-2xl font-bold tabular-nums">{row.amountLabel}</span>
          </div>

          <div className="mt-2 flex items-baseline justify-between gap-3 text-sm">
            <span className="text-neutral-600 dark:text-neutral-300">Stays in Bali</span>
            <span className={cn('font-semibold tabular-nums', row.isDirect ? 'text-brand-ink dark:text-brand' : 'text-neutral-900 dark:text-white')}>
              {row.staysLabel}
            </span>
          </div>

          <div className="mt-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="text-neutral-600 dark:text-neutral-300">Gap vs direct</span>
            <span className="font-semibold tabular-nums text-red-600 dark:text-red-400">
              {row.gapLabel}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
