'use client';

import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import { BrandWordmark } from '@/components/layout/BrandWordmark';
import { countActiveFilters } from '@/components/features/ExploreFilterPills';
import { useExploreFilters } from '@/components/features/ExploreFiltersProvider';

/**
 * Compact sticky top bar for /experiences on phones. The desktop header is
 * intentionally hidden below md, so this owns brand, the single search entry
 * and the one filter-sheet trigger. The search pill focuses the inline field
 * further down the page — it never opens a second search state.
 */
export function ExperiencesMobileTopBar() {
  const filters = useExploreFilters();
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

  const focusSearch = () => {
    const input = document.getElementById('experiences-search') as HTMLInputElement | null;
    input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    input?.focus({ preventScroll: true });
  };

  return (
    <div className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/95 backdrop-blur-md md:hidden dark:border-white/10 dark:bg-neutral-950/95">
      <div className="flex items-center gap-2.5 px-4 py-2.5">
        <Link href="/" aria-label="BaliWild home" className="shrink-0">
          <BrandWordmark solid className="text-base" />
        </Link>

        <button
          type="button"
          onClick={focusSearch}
          aria-label="Search adventures"
          className="flex min-h-[42px] flex-1 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 text-left shadow-sm dark:border-white/10 dark:bg-neutral-900"
        >
          <Search className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
          <span className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
            Search adventures
          </span>
        </button>

        <button
          type="button"
          onClick={() => filters.setFilterSheetOpen(true)}
          aria-label="Open filters"
          aria-expanded={filters.filterSheetOpen}
          aria-haspopup="dialog"
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white dark:border-white/20 dark:bg-neutral-900"
        >
          <SlidersHorizontal className="h-5 w-5 text-neutral-700 dark:text-neutral-300" aria-hidden="true" />
          {activeCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-brand-ink">
              {activeCount > 9 ? '9+' : activeCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
