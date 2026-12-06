import Link from 'next/link';
import type { Metadata } from 'next';
import { ShieldCheck, Zap, RefreshCw } from 'lucide-react';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ExploreFiltersProvider } from '@/components/features/ExploreFiltersProvider';
import { ExperiencesCatalogue } from '@/components/features/ExperiencesCatalogue';
import { ExperiencesCategoryTabs } from '@/components/features/ExperiencesCategoryTabs';
import { ExploreControlBar } from '@/components/features/ExploreControlBar';
import { CategoryMomentBanner } from '@/components/features/CategoryMomentBanner';
import { generateExperiencesMetadata } from '@/lib/seo';
import { CATEGORY_REGISTRY, resolveCategory, type MegaCategorySlug } from '@/lib/taxonomy';
import { getCataloguePage } from '@/lib/catalogueQuery';

export const metadata: Metadata = generateExperiencesMetadata();

export const dynamic = 'force-dynamic';

interface ExperiencesPageProps {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    q?: string;
    page?: string;
  }>;
}

const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
] as const;

export default async function ExperiencesPage({ searchParams }: ExperiencesPageProps) {
  const params = await searchParams;
  const category = params.category ?? null;
  const sort = params.sort ?? 'popular';
  const query = params.q ?? '';
  const page = Math.max(1, parseInt(params.page ?? '1', 10));
  const pageSize = 12;

  // Filtering, ordering and LIMIT/OFFSET happen in the database. Only the
  // current page is hydrated with relations (see src/lib/catalogueQuery.ts).
  const { items: ventureItems, totalPages } = await getCataloguePage({
    category,
    query,
    sort,
    page,
    pageSize,
  });

  const buildUrl = (overrides: {
    category?: string | null;
    sort?: string;
    q?: string;
    page?: number;
  }) => {
    const url = new URL('/experiences', getBaseUrl());
    const nextCategory = overrides.category !== undefined ? overrides.category : category;
    const nextSort = overrides.sort ?? sort;
    const nextQuery = overrides.q ?? query;
    const nextPage = overrides.page ?? page;
    if (nextCategory) url.searchParams.set('category', nextCategory);
    if (nextQuery) url.searchParams.set('q', nextQuery);
    if (nextSort !== 'popular') url.searchParams.set('sort', nextSort);
    if (nextPage > 1) url.searchParams.set('page', String(nextPage));
    return url.toString();
  };

  const sortUrls: Record<string, string> = Object.fromEntries(
    SORT_OPTIONS.map((option) => [option.value, buildUrl({ sort: option.value, page: 1 })])
  );

  const categoryTabs = [
    { slug: '' as MegaCategorySlug | '', short: 'All' },
    ...CATEGORY_REGISTRY.map((entry) => ({ slug: entry.slug, short: entry.short })),
  ].map((tab) => ({
    slug: tab.slug,
    short: tab.short,
    href: buildUrl({ category: tab.slug || null, page: 1 }),
    active: (category ?? '') === tab.slug,
  }));

  const selectedCategory = resolveCategory(category ?? '');
  const popularCategoryLinks = CATEGORY_REGISTRY.slice(0, 3).map((entry) => ({
    label: entry.short,
    href: buildUrl({ category: entry.slug, page: 1 }),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      <GlobalDesktopHeader />

      <main className="flex-1 pb-28 md:pb-0">
        <ExploreFiltersProvider>
        <ExploreControlBar showBack tabs={categoryTabs} />
        <DesktopBreadcrumb label="Experiences" />

        {/* Compact catalog header — no hero banner, no duplicate burger menu. */}
        <section className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 md:pt-6 lg:px-10">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral-900 dark:text-white md:text-3xl">
            All Bali Adventures
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Curated adventures operated directly by BaliWild — instant confirmation &amp; 80% refund when you cancel 24h before.
          </p>
        </section>

        {/* Three proof points directly under the H1, before the first decision. */}
        <section
          aria-label="Booking assurances"
          className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-2 px-4 pt-3 text-xs font-medium text-neutral-600 sm:px-6 md:pt-4 lg:px-10 dark:text-neutral-400"
        >
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-brand-ink dark:text-brand" aria-hidden="true" />
            Instant confirmation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <RefreshCw className="h-4 w-4 text-brand-ink dark:text-brand" aria-hidden="true" />
            80% refund ≥24h
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-brand-ink dark:text-brand" aria-hidden="true" />
            100% Bali-owned &amp; operated
          </span>
        </section>

        {/* Row 1 — horizontal, scrollable category strip with line icons (desktop; mobile has it inside the sticky header). */}
        <div className="hidden md:block">
          <ExperiencesCategoryTabs tabs={categoryTabs} />
        </div>

        {selectedCategory && <CategoryMomentBanner slug={selectedCategory.slug} />}

        {/* Row 2 + product grid — one control system, then the full catalogue. */}
        <section className="mx-auto max-w-[1440px] px-4 pt-3 pb-10 sm:px-6 lg:px-10 md:pb-14">
          <ExperiencesCatalogue
            ventures={ventureItems}
            query={query}
            sort={sort}
            sortUrls={sortUrls}
            category={category}
            popularCategoryLinks={popularCategoryLinks}
          />

          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              {page > 1 && (
                <Link
                  href={buildUrl({ page: page - 1 })}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-neutral-200 px-4 py-2 text-neutral-700 hover:bg-neutral-50 dark:border-white/10 dark:text-white"
                >
                  Previous
                </Link>
              )}
              <span className="flex min-h-[44px] items-center px-4 text-neutral-600 dark:text-neutral-400">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={buildUrl({ page: page + 1 })}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-neutral-200 px-4 py-2 text-neutral-700 hover:bg-neutral-50 dark:border-white/10 dark:text-white"
                >
                  Next
                </Link>
              )}
            </nav>
          )}

          {/* Trust banner — after the grid so it never splits the catalogue. */}
          <div className="trust-banner mt-10">
            <ShieldCheck className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
            <p className="text-sm font-semibold sm:text-base">
              100% Operated by BaliWild
              <span className="text-neutral-600 dark:text-[#D1D5DB]">
                {' '}— Certified Local Guides · Safety-Checked Equipment · 24/7 Personal Concierge
              </span>
            </p>
          </div>
        </section>
        </ExploreFiltersProvider>
      </main>

      <SiteFooter />
    </div>
  );
}

function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? 'https://baliwild.com').replace(/\/$/, '');
}
