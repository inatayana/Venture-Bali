import Link from 'next/link';
import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ExploreFiltersProvider } from '@/components/features/ExploreFiltersProvider';
import { ExperiencesCatalogue } from '@/components/features/ExperiencesCatalogue';
import { generateExperiencesMetadata } from '@/lib/seo';
import { CATEGORY_REGISTRY } from '@/lib/taxonomy';
import { getCataloguePage } from '@/lib/catalogueQuery';
import { cn } from '@/utils/cn';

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

const hideScrollbar =
  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden';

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

  const categoryTabs = [{ slug: '', short: 'All', emoji: '✨' }, ...CATEGORY_REGISTRY];

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      <GlobalDesktopHeader />

      <main className="flex-1">
        <DesktopBreadcrumb label="Experiences" />

        {/* Compact catalog header — no hero banner, no duplicate burger menu. */}
        <section className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 md:pt-6 lg:px-10">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral-900 dark:text-white md:text-3xl">
            All Bali Adventures
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Curated adventures operated directly by BaliWild — instant confirmation &amp; 24h free cancellation.
          </p>
        </section>

        {/* Row 1 — horizontal, scrollable category strip with icon tabs. */}
        <nav
          aria-label="Browse adventures by category"
          className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 md:pt-5 lg:px-10"
        >
          <div className={cn('flex items-center gap-2 overflow-x-auto pb-2', hideScrollbar)}>
            {categoryTabs.map((tab) => {
              const active = (category ?? '') === tab.slug;
              return (
                <Link
                  key={tab.slug || 'all'}
                  href={buildUrl({ category: tab.slug || null, page: 1 })}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
                    active
                      ? 'border-brand-ink bg-brand-ink text-brand shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-brand-ink/50'
                  )}
                >
                  <span className="text-base leading-none" aria-hidden="true">
                    {tab.emoji}
                  </span>
                  <span>{tab.short}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Row 2 + product grid — one control system, then the full catalogue. */}
        <section className="mx-auto max-w-[1440px] px-4 pt-3 pb-10 sm:px-6 lg:px-10 md:pb-14">
          <ExploreFiltersProvider>
            <ExperiencesCatalogue
              ventures={ventureItems}
              query={query}
              sort={sort}
              sortUrls={sortUrls}
              category={category}
            />
          </ExploreFiltersProvider>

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
              <span className="text-white/60">
                {' '}— Certified Local Guides · Safety-Checked Equipment · 24/7 Personal Concierge
              </span>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? 'https://baliwild.com').replace(/\/$/, '');
}
