'use client';

import { Car, KeyRound, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { CategoryChips } from '@/components/features/CategoryChips';
import { CATEGORY_REGISTRY, type MegaCategorySlug } from '@/lib/taxonomy';
import type { DifficultyFilter } from '@/lib/filterCatalogue';
import { cn } from '@/utils/cn';

export interface ExploreFilterPillsProps {
  /** Selected category as its short label (e.g. 'Rafting'), or null for all. */
  selectedCategory: string | null;
  onCategorySelect: (categoryShort: string | null) => void;
  transferIncluded: boolean;
  onTransferIncludedChange: (value: boolean) => void;
  selfDriveOnly: boolean;
  onSelfDriveChange: (value: boolean) => void;
  /** Whether the full-screen Filters modal is open. */
  filtersOpen: boolean;
  onFiltersToggle: () => void;
  /** Whether the Best Seller filter is active (counts towards the badge). */
  bestSeller?: boolean;
  /**
   * Render the "Filters" entry inside the strip. Turn off when the surrounding
   * layout already owns a filter entry (e.g. the homepage heading row) so the
   * same viewport never shows two buttons opening the same modal.
   */
  showFiltersTrigger?: boolean;
  className?: string;
}

const scrollbarHidden =
  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden';

const pillBase =
  'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2';

const pillActive = 'border-brand-ink bg-brand-ink text-brand shadow-sm';
const pillIdle =
  'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:border-brand-ink/50 dark:hover:bg-brand/5';

/**
 * Single definition of "how many filters are active" for every badge that
 * points at the filter sheet (homepage heading, pill strip, mobile top bar).
 * Keep in sync with the sections inside ExploreFilterModal.
 */
export function countActiveFilters({
  transferIncluded,
  selfDriveOnly,
  bestSeller,
  selectedCategory,
  freeCancellationOnly = false,
  instantConfirmationOnly = false,
  durationBucket = 'any',
  difficulty = 'any',
  maxPriceIdr = null,
  minRating = null,
}: {
  transferIncluded: boolean;
  selfDriveOnly: boolean;
  bestSeller: boolean;
  selectedCategory: string | null;
  freeCancellationOnly?: boolean;
  instantConfirmationOnly?: boolean;
  durationBucket?: 'any' | 'short' | 'half' | 'full';
  difficulty?: DifficultyFilter;
  maxPriceIdr?: number | null;
  minRating?: number | null;
}): number {
  return (
    (transferIncluded ? 1 : 0) +
    (selfDriveOnly ? 1 : 0) +
    (bestSeller ? 1 : 0) +
    (freeCancellationOnly ? 1 : 0) +
    (instantConfirmationOnly ? 1 : 0) +
    (durationBucket !== 'any' ? 1 : 0) +
    (difficulty !== 'any' ? 1 : 0) +
    (maxPriceIdr !== null ? 1 : 0) +
    (minRating !== null ? 1 : 0) +
    (selectedCategory !== null ? 1 : 0)
  );
}

export function FilterTogglePill({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Car;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(pillBase, active ? pillActive : pillIdle)}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}

/**
 * The "Filters" entry that opens the full-screen filter modal.
 * Shared by the desktop pill strip, the homepage heading row and the mobile
 * control bar so the trigger keeps one look everywhere.
 */
export function FiltersTriggerButton({
  activeCount,
  open = false,
  onClick,
  className,
}: {
  /** Number of active logistics/featured filters — drives the badge. */
  activeCount: number;
  open?: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-haspopup="dialog"
      className={cn(pillBase, open ? pillActive : pillIdle, className)}
    >
      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
      Filters
      {activeCount > 0 && (
        <span className="ml-0.5 rounded-full bg-brand px-1.5 text-[11px] font-bold text-brand-ink">
          {activeCount}
        </span>
      )}
      <ChevronDown
        className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
        aria-hidden="true"
      />
    </button>
  );
}

/**
 * Horizontal filter pill strip for the Explore catalogue.
 * Airbnb-style capsule row: [Filters] [Transfer Included] [Self-Drive] | category pills.
 * Categories reuse the shared CategoryChips component (single-select).
 */
export function ExploreFilterPills({
  selectedCategory,
  onCategorySelect,
  transferIncluded,
  onTransferIncludedChange,
  selfDriveOnly,
  onSelfDriveChange,
  filtersOpen,
  onFiltersToggle,
  bestSeller = false,
  showFiltersTrigger = true,
  className,
}: ExploreFilterPillsProps) {
  const selectedSlug: MegaCategorySlug | null =
    CATEGORY_REGISTRY.find((category) => category.short === selectedCategory)?.slug ?? null;

  const advancedActive = countActiveFilters({
    transferIncluded,
    selfDriveOnly,
    bestSeller,
    selectedCategory,
  });

  return (
    <div
      className={cn('flex items-center gap-2 overflow-x-auto pb-2', scrollbarHidden, className)}
      role="group"
      aria-label="Filter adventures"
    >
      {/* Desktop-only filter entry — mobile uses the top bar slider button instead, so exactly one filter entry per viewport. */}
      {showFiltersTrigger && (
        <FiltersTriggerButton
          activeCount={advancedActive}
          open={filtersOpen}
          onClick={onFiltersToggle}
          className="hidden md:inline-flex"
        />
      )}

      <FilterTogglePill
        active={transferIncluded}
        onClick={() => onTransferIncludedChange(!transferIncluded)}
        icon={Car}
        label="Transfer Included"
      />
      <FilterTogglePill
        active={selfDriveOnly}
        onClick={() => onSelfDriveChange(!selfDriveOnly)}
        icon={KeyRound}
        label="Self-Drive"
      />

      <div className="mx-1 h-6 w-px shrink-0 bg-neutral-200 dark:bg-white/10" aria-hidden="true" />

      <CategoryChips
        selected={selectedSlug ? [selectedSlug] : []}
        onChange={(slugs) => {
          const slug = slugs[slugs.length - 1] ?? null;
          const short = CATEGORY_REGISTRY.find((category) => category.slug === slug)?.short ?? null;
          onCategorySelect(short);
        }}
        multiSelect={false}
        variant="chips"
        className="shrink-0"
      />
    </div>
  );
}
