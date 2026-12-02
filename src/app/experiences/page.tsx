import Link from 'next/link';
import { Metadata } from 'next';
import { ArrowRight, Clock, ShieldCheck, Star } from 'lucide-react';
import { VentureExplorer } from '@/components/features/VentureExplorer';
import { CategoryQuickMenu } from '@/components/features/CategoryQuickMenu';
import { CatalogueSortMenu } from '@/components/features/CatalogueSortMenu';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { DesktopNavMenu } from '@/components/layout/DesktopNavMenu';
import { generateExperiencesMetadata } from '@/lib/seo';
import { CATEGORY_REGISTRY } from '@/lib/taxonomy';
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

export default async function ExperiencesPage({ searchParams }: ExperiencesPageProps) {
  const params = await searchParams;
  const category = params.category ?? null;
  const sort = params.sort ?? 'popular';
  const query = params.q ?? '';
  const page = Math.max(1, parseInt(params.page ?? '1', 10));
  const pageSize = 12;

  // Filtering, ordering and LIMIT/OFFSET happen in the database. Only the
  // current page is hydrated with relations (see src/lib/catalogueQuery.ts).
  const { items: ventureItems, total, totalPages } = await getCataloguePage({
    category,
    query,
    sort,
    page,
    pageSize,
  });

  const categories = CATEGORY_REGISTRY;

  // Build URL for sort links
  const buildSortUrl = (value: string) => {
    const url = new URL(`/experiences`, getBaseUrl());
    if (category) url.searchParams.set('category', category);
    if (query) url.searchParams.set('q', query);
    url.searchParams.set('sort', value);
    return url.toString();
  };

  // Build URL for pagination
  const buildPageUrl = (pageNum: number) => {
    const url = new URL(`/experiences`, getBaseUrl());
    if (category) url.searchParams.set('category', category);
    if (query) url.searchParams.set('q', query);
    if (sort !== 'popular') url.searchParams.set('sort', sort);
    if (pageNum > 1) url.searchParams.set('page', String(pageNum));
    return url.toString();
  };

  return (
    <main className="min-h-screen bg-neutral-50">
      <GlobalDesktopHeader />

      <DesktopBreadcrumb label="All Adventures" />

      {/* Hero */}
      <section className="relative bg-brand-ink text-white py-12 lg:py-24 overflow-hidden">
        {/* Background image */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage:
              'url("/images/bali-adventure-hero.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 z-10 bg-brand-ink/70" />
        <div className="container mx-auto px-4 relative z-20">
          <div className="mb-6 flex items-start justify-between gap-4">
            <DesktopNavMenu variant="dark" />
          </div>
          <div className="max-w-2xl">
            <h1 className="font-heading text-3xl lg:text-5xl font-bold mb-3 leading-tight">
              All Adventures in Bali
            </h1>
            <p className="text-brand/80 text-base lg:text-xl mb-8 max-w-xl">
              Discover {total} curated activities — from sunrise ATV rides to river tubing,
              jungle swings to sunset cruises. Book instantly with flexible cancellation — 80% refund if cancelled ≥24h.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-start sm:justify-center gap-4">
              <Link
                href="/experiences"
                className="min-h-[48px] px-8 py-3 rounded-xl bg-brand text-brand-ink font-semibold text-lg hover:bg-brand/90 transition-colors inline-flex items-center gap-2"
              >
                Explore All Adventures <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                href="/why-book-direct"
                className="min-h-[48px] px-8 py-3 rounded-xl border-2 border-white text-white font-semibold text-lg hover:bg-white/10 transition-colors"
              >
                Why Book Direct
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-4 text-xs text-brand/60">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>4.9★ from verified reviews</span>
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Licensed local operators</span>
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Instant confirmation</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Category Quick Menu */}
      <section className="container mx-auto px-4 py-6 -mt-6">
        <CategoryQuickMenu currentCategory={category ?? 'All'} />
      </section>

      {/* Toolbar: Search + Sort + Results count */}
      <section className="container mx-auto px-4 pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <form className="flex-1 max-w-md" role="search">
            <label htmlFor="search" className="sr-only">Search adventures</label>
            <div className="relative">
              <input
                id="search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Search ATV, rafting, tubing..."
                className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-neutral-900 placeholder-neutral-400 focus:border-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-ink/20"
              />
            </div>
          </form>
          <div className="flex items-center gap-3">
            <CatalogueSortMenu
              value={sort}
              urls={{
                popular: buildSortUrl('popular'),
                'price-asc': buildSortUrl('price-asc'),
                'price-desc': buildSortUrl('price-desc'),
                newest: buildSortUrl('newest'),
              }}
              options={[
                { value: 'popular', label: 'Most popular' },
                { value: 'price-asc', label: 'Price: low to high' },
                { value: 'price-desc', label: 'Price: high to low' },
                { value: 'newest', label: 'Newest first' },
              ]}
            />
          </div>
        </div>
        <p className="mt-3 text-sm text-neutral-600">
          Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, total)} of {total} adventures
          {category && ` in ${categories.find((c) => c.slug === category)?.canonical ?? category}`}
          {query && ` matching "${query}"`}.
        </p>
      </section>

      {/* Grid */}
      <section className="container mx-auto px-4 pb-12">
        {ventureItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-neutral-600 mb-4">No adventures found.</p>
            <Link
              href="/experiences"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-ink px-6 text-base font-semibold text-white hover:bg-neutral-900"
            >
              Clear filters
            </Link>
          </div>
        ) : (
          <>
            <VentureExplorer ventures={ventureItems} />
            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
                {page > 1 && (
                  <Link
                    href={buildPageUrl(page - 1)}
                    className="min-h-[44px] px-4 py-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                  >
                    Previous
                  </Link>
                )}
                <span className="min-h-[44px] flex items-center px-4 text-neutral-600">
                  Page {page} of {totalPages}
                </span>
                {page < totalPages && (
                  <Link
                    href={buildPageUrl(page + 1)}
                    className="min-h-[44px] px-4 py-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                  >
                    Next
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}

function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? 'https://baliwild.com').replace(/\/$/, '');
}