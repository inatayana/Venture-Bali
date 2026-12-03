'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { VentureCard } from '@/components/ui';
import { filterCatalogue } from '@/lib/filterCatalogue';
import { EXPLORE_SORT_OPTIONS } from '@/lib/exploreFiltersUrl';
import { CatalogueSortMenu } from '@/components/features/CatalogueSortMenu';
import { CatalogueFilterSheet } from '@/components/features/CatalogueFilterSheet';
import { countActiveFilters } from '@/components/features/ExploreFilterPills';
import { useExploreFilters } from '@/components/features/ExploreFiltersProvider';
import { cn } from '@/utils/cn';
import type { VentureItem } from '@/types/venture';

interface ExperiencesCatalogueProps {
  /** The already server-filtered page of products (category / q / sort / page). */
  ventures: VentureItem[];
  /** Active search term from the URL, echoed into the inline search input. */
  query: string;
  /** Active URL sort value. */
  sort: string;
  /** Prebuilt sort navigation URLs (server component builds them). */
  sortUrls: Record<string, string>;
  /** Active category slug, preserved when the inline search is submitted. */
  category: string | null;
}

const pillBase =
  'inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2';
const pillIdle =
  'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-brand-ink/50';
const pillActive = 'border-brand-ink bg-brand-ink text-brand shadow-sm';

/**
 * The single control system for /experiences.
 *
 * Search + category + sort are URL-driven (the server component re-queries the
 * database). The four quick pills and the full filter sheet are client-side
 * refinements over the current page, shared with the home catalogue through
 * ExploreFiltersProvider. There is exactly one search input, one filter entry
 * point and one sort control — no stacked duplicates.
 */
export function ExperiencesCatalogue({
  ventures,
  query,
  sort,
  sortUrls,
  category,
}: ExperiencesCatalogueProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const filters = useExploreFilters();
  const { setResultCount } = filters;

  // sortBy is intentionally omitted: server-side ordering is authoritative.
  // An empty string makes filterCatalogue skip its client-side re-sort.
  const filtered = filterCatalogue(ventures, {
    search: '',
    date: '',
    pax: 1,
    transferIncluded: filters.transferIncluded,
    selfDriveOnly: filters.selfDriveOnly,
    bestSellerOnly: filters.bestSellerOnly,
    freeCancellationOnly: filters.freeCancellationOnly,
    instantConfirmationOnly: filters.instantConfirmationOnly,
    durationBucket: filters.durationBucket,
    maxPriceIdr: filters.maxPriceIdr,
    minRating: filters.minRating,
    selectedCategory: null,
    sortBy: '',
  });

  useEffect(() => {
    setResultCount(filtered.length);
  }, [filtered.length, setResultCount]);

  const activeCount = countActiveFilters({
    transferIncluded: filters.transferIncluded,
    selfDriveOnly: filters.selfDriveOnly,
    bestSeller: filters.bestSellerOnly,
    selectedCategory: null,
    freeCancellationOnly: filters.freeCancellationOnly,
    instantConfirmationOnly: filters.instantConfirmationOnly,
    durationBucket: filters.durationBucket,
    maxPriceIdr: filters.maxPriceIdr,
    minRating: filters.minRating,
  });

  return (
    <>
      {/* Row 2 — one horizontal utility bar: search + quick pills | count + sort */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2 md:min-w-0">
          <form action="/experiences" method="get" role="search" className="relative w-full sm:w-auto sm:min-w-[220px] sm:flex-1 sm:max-w-xs">
            <label htmlFor="experiences-search" className="sr-only">
              Search adventures
            </label>
            {category && <input type="hidden" name="category" value={category} />}
            {sort !== 'popular' && <input type="hidden" name="sort" value={sort} />}
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              id="experiences-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search ATV, rafting, tubing..."
              className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-9 pr-4 text-sm text-neutral-900 placeholder-neutral-400 focus:border-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-ink/20 dark:border-white/10 dark:bg-neutral-900 dark:text-white"
            />
          </form>

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className={cn(pillBase, pillIdle)}
            aria-haspopup="dialog"
          >
            Price
            {filters.maxPriceIdr !== null && (
              <span className="rounded-full bg-brand px-1.5 text-[11px] font-bold text-brand-ink">1</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className={cn(pillBase, pillIdle)}
            aria-haspopup="dialog"
          >
            Duration
            {filters.durationBucket !== 'any' && (
              <span className="rounded-full bg-brand px-1.5 text-[11px] font-bold text-brand-ink">1</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className={cn(pillBase, pillIdle)}
            aria-haspopup="dialog"
          >
            Difficulty
            {filters.minRating !== null && (
              <span className="rounded-full bg-brand px-1.5 text-[11px] font-bold text-brand-ink">1</span>
            )}
          </button>
          <button
            type="button"
            aria-pressed={filters.transferIncluded}
            onClick={() => filters.setTransferIncluded(!filters.transferIncluded)}
            className={cn(pillBase, filters.transferIncluded ? pillActive : pillIdle)}
          >
            Pickup Included
          </button>
          <span className="sr-only">{activeCount} advanced filters active</span>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 md:justify-end">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Showing {filtered.length} {filtered.length === 1 ? 'adventure' : 'adventures'}
          </p>
          <CatalogueSortMenu
            value={sort}
            options={[...EXPLORE_SORT_OPTIONS]}
            urls={sortUrls}
          />
        </div>
      </div>

      {/* Product grid — immediately below the single filter bar */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="mb-4 text-neutral-600 dark:text-neutral-400">No adventures found.</p>
          <button
            type="button"
            onClick={() => {
              filters.setTransferIncluded(false);
              filters.setSelfDriveOnly(false);
              filters.setBestSellerOnly(false);
              filters.setFreeCancellationOnly(false);
              filters.setInstantConfirmationOnly(false);
              filters.setDurationBucket('any');
              filters.setMaxPriceIdr(null);
              filters.setMinRating(null);
            }}
            className="inline-flex min-h-[44px] items-center rounded-full bg-brand-ink px-6 text-sm font-semibold text-white hover:bg-neutral-900"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((venture) => (
            <VentureCard
              key={venture.id}
              venture={venture}
              href={`/experiences/${venture.id}/${venture.slug}`}
            />
          ))}
        </div>
      )}

      <CatalogueFilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        resultCount={filtered.length}
      />
    </>
  );
}
