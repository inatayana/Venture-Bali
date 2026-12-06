'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import { BrandWordmark } from '@/components/layout/BrandWordmark';
import { countActiveFilters } from '@/components/features/ExploreFilterPills';
import { useExploreFilters } from '@/components/features/ExploreFiltersProvider';
import { ExploreSearchOverlay } from '@/components/features/ExploreSearchOverlay';

/**
 * Compact sticky top bar for /experiences on phones. The desktop header is
 * intentionally hidden below md, so this owns brand, the SINGLE search entry
 * (opens the unified search overlay — there is no second mid-page search bar)
 * and the one filter-sheet trigger.
 */
export function ExperiencesMobileTopBar() {
  const filters = useExploreFilters();
  const [searchOpen, setSearchOpen] = useState(false);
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

  return (
    <>
      <div className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2.5 px-4 py-2.5">
          <Link href="/" aria-label="BaliWild home" className="shrink-0">
            <BrandWordmark solid className="text-base" />
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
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

      <ExploreSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
