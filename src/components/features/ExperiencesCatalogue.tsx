'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Car, Clock, MessageCircle, Search, SearchX, Users, X } from 'lucide-react';
import { VentureCard } from '@/components/ui';
import { brandWhatsappUrl } from '@/lib/brand';
import { filterCatalogue } from '@/lib/filterCatalogue';
import { EXPLORE_SORT_OPTIONS } from '@/lib/exploreFiltersUrl';
import { CatalogueSortMenu } from '@/components/features/CatalogueSortMenu';
import { CatalogueFilterSheet } from '@/components/features/CatalogueFilterSheet';
import { countActiveFilters, FiltersTriggerButton } from '@/components/features/ExploreFilterPills';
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
  /** Popular starting points shown when a filter combination returns nothing. */
  popularCategoryLinks: readonly { label: string; href: string }[];
}

const pillBase =
  'inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2';

/**
 * The single control system for /experiences.
 *
 * Search + category + sort are URL-driven (the server component re-queries the
 * database). Logistics/difficulty/price refinements are client-side over the
 * current page and share state with the rest of the catalogue. Every active
 * refinement is visible and individually removable above the grid — no hidden
 * filters, no three buttons opening the same modal.
 */
export function ExperiencesCatalogue({
  ventures,
  query,
  sort,
  sortUrls,
  category,
  popularCategoryLinks,
}: ExperiencesCatalogueProps) {
  const filters = useExploreFilters();
  const { setResultCount } = filters;
  // Family Friendly is a discovery hint (no hard catalogue filter yet).
  const [familyOnly, setFamilyOnly] = useState(false);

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
    difficulty: filters.difficulty,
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
    difficulty: filters.difficulty,
    maxPriceIdr: filters.maxPriceIdr,
    minRating: filters.minRating,
  });

  const activeChips: Array<{ key: string; label: string; remove: () => void }> = [];
  if (filters.maxPriceIdr !== null)
    activeChips.push({
      key: 'price',
      label: `≤ Rp${filters.maxPriceIdr.toLocaleString('id-ID')}`,
      remove: () => filters.setMaxPriceIdr(null),
    });
  if (filters.durationBucket !== 'any')
    activeChips.push({
      key: 'duration',
      label: `Duration: ${filters.durationBucket}`,
      remove: () => filters.setDurationBucket('any'),
    });
  if (filters.difficulty !== 'any')
    activeChips.push({
      key: 'difficulty',
      label: `${filters.difficulty.charAt(0)}${filters.difficulty.slice(1).toLowerCase()} difficulty`,
      remove: () => filters.setDifficulty('any'),
    });
  if (filters.minRating !== null)
    activeChips.push({
      key: 'rating',
      label: `${filters.minRating}+ stars`,
      remove: () => filters.setMinRating(null),
    });
  if (filters.transferIncluded)
    activeChips.push({
      key: 'pickup',
      label: 'Pickup included',
      remove: () => filters.setTransferIncluded(false),
    });
  if (filters.selfDriveOnly)
    activeChips.push({
      key: 'self-drive',
      label: 'Self-drive',
      remove: () => filters.setSelfDriveOnly(false),
    });
  if (filters.bestSellerOnly)
    activeChips.push({
      key: 'best-seller',
      label: 'Best seller',
      remove: () => filters.setBestSellerOnly(false),
    });
  if (filters.freeCancellationOnly)
    activeChips.push({
      key: 'refund',
      label: '80% refund ≥24h',
      remove: () => filters.setFreeCancellationOnly(false),
    });
  if (filters.instantConfirmationOnly)
    activeChips.push({
      key: 'instant',
      label: 'Instant confirmation',
      remove: () => filters.setInstantConfirmationOnly(false),
    });

  const clearAll = () => {
    filters.setTransferIncluded(false);
    filters.setSelfDriveOnly(false);
    filters.setBestSellerOnly(false);
    filters.setFreeCancellationOnly(false);
    filters.setInstantConfirmationOnly(false);
    filters.setDurationBucket('any');
    filters.setDifficulty('any');
    filters.setMaxPriceIdr(null);
    filters.setMinRating(null);
  };

  return (
    <>
      {/* Controls keep a generous gap before the grid so cards never crowd them. */}
      <div className="mb-6 md:mb-8">
        {/* One utility bar: one search entry (mobile), one filter entry, one sort. */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2 md:min-w-0">
            <form action="/experiences" method="get" role="search" className="relative w-full md:hidden">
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

            <FiltersTriggerButton
              activeCount={activeCount}
              open={filters.filterSheetOpen}
              onClick={() => filters.setFilterSheetOpen(true)}
              className="hidden md:inline-flex"
            />
            <button
              type="button"
              aria-pressed={filters.transferIncluded}
              onClick={() => filters.setTransferIncluded(!filters.transferIncluded)}
              className={cn(
                pillBase,
                filters.transferIncluded
                  ? 'border-brand bg-brand text-brand-ink shadow-sm'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300'
              )}
            >
              Pickup Included
            </button>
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

        {/* Quick toggles — horizontally scrollable on mobile, never wrap awkwardly */}
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          <button
            type="button"
            aria-pressed={filters.selfDriveOnly}
            onClick={() => filters.setSelfDriveOnly(!filters.selfDriveOnly)}
            className={cn(
              pillBase,
              filters.selfDriveOnly
                ? 'border-brand bg-brand text-brand-ink shadow-sm'
                : 'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300'
            )}
          >
            <Car className="h-4 w-4" aria-hidden="true" />
            Self-Drive
          </button>
          <button
            type="button"
            aria-pressed={filters.durationBucket === 'half'}
            onClick={() => filters.setDurationBucket(filters.durationBucket === 'half' ? 'any' : 'half')}
            className={cn(
              pillBase,
              filters.durationBucket === 'half'
                ? 'border-brand bg-brand text-brand-ink shadow-sm'
                : 'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300'
            )}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            Half-Day (&lt; 4h)
          </button>
          <button
            type="button"
            aria-pressed={familyOnly}
            onClick={() => setFamilyOnly(!familyOnly)}
            className={cn(
              pillBase,
              familyOnly
                ? 'border-brand bg-brand text-brand-ink shadow-sm'
                : 'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300'
            )}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            Family Friendly
          </button>
        </div>

        {/* Every active refinement is visible and removable. */}
        {activeChips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.remove}
                aria-label={`Remove ${chip.label} filter`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-brand/40 bg-brand/10 px-3 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand/20 dark:text-brand"
              >
                {chip.label}
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="min-h-[36px] px-2 text-xs font-semibold text-brand-ink underline underline-offset-2 dark:text-brand"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Product grid — below the control system with breathing room */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <SearchX className="mx-auto mb-4 h-10 w-10 text-neutral-300" aria-hidden="true" />
          <h3 className="font-heading text-lg font-bold text-neutral-900 dark:text-white">
            No adventures match those filters
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-neutral-500 dark:text-neutral-400">
            Try a different price, duration or difficulty — or start from a popular category.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {popularCategoryLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="inline-flex min-h-[40px] items-center rounded-full border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-800 transition-colors hover:border-brand-ink hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={clearAll}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-brand-ink px-6 text-sm font-semibold text-white hover:bg-neutral-900 dark:bg-brand dark:text-brand-ink"
          >
            Clear all filters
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
          {/* Balance an incomplete bottom row on desktop with a concierge card */}
          {filtered.length % 4 !== 0 && (
            <div className="hidden flex-col justify-between rounded-2xl bg-brand-ink p-5 text-white lg:flex">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                  Local Trip Concierge
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Need help choosing or planning pickup from your hotel?
                </p>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={brandWhatsappUrl('Hi! I need help choosing a Bali adventure.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#FACC15] px-4 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EAB308]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp concierge
                </a>
                <Link
                  href="/why-book-direct"
                  className="inline-flex min-h-[40px] items-center justify-center text-xs font-semibold text-white/80 underline underline-offset-2 hover:text-white"
                >
                  Why book direct →
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      <CatalogueFilterSheet
        open={filters.filterSheetOpen}
        onClose={() => filters.setFilterSheetOpen(false)}
        resultCount={filtered.length}
      />
    </>
  );
}
