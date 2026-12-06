import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { MapPin } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { ExploreSpecControls } from '@/components/features/ExploreSpecControls';
import { ExploreControlBar } from '@/components/features/ExploreControlBar';
import { ExploreIntentBar } from '@/components/features/ExploreIntentBar';
import { RecentlyViewedBar } from '@/components/features/RecentlyViewedBar';
import { VentureExplorer } from '@/components/features/VentureExplorer';
import { ExploreFiltersProvider } from '@/components/features/ExploreFiltersProvider';
import { CATEGORY_REGISTRY } from '@/lib/taxonomy';
import { coverForCategory } from '@/lib/coverImage';
import { toVentureItem, ventureWithRelations } from '@/lib/ventureMapper';
import type { VentureItem } from '@/types/venture';

/**
 * Explore — curated discovery by area & mood. Strict mobile hierarchy:
 *   1. sticky search + category header (top-0)
 *   2. horizontal region slider (4-grid on desktop)
 *   3. "Book Today, Go Today" carousel + quick-filter grid
 * Kept out of the index because /experiences is the canonical SEO catalogue.
 */
export const metadata: Metadata = {
  title: 'Explore Bali Adventures | BaliWild',
  description: 'Browse every BaliWild adventure by area and mood — Ubud, Mount Batur, Nusa Penida and South Bali.',
  robots: { index: false, follow: true },
};

export const dynamic = 'force-dynamic';

const REGIONS = [
  { name: 'Ubud & Gianyar', query: 'Ubud', category: 'ATV' },
  { name: 'Mount Batur & Kintamani', query: 'Batur', category: 'Trekking' },
  { name: 'Nusa Penida & Lembongan', query: 'Nusa Penida', category: 'Snorkeling' },
  { name: 'Nusa Dua & South Bali', query: 'Nusa Dua', category: 'Water Sports' },
] as const;

export default async function ExplorePage() {
  let ventures: VentureItem[] = [];
  let source: 'database' | 'fallback' = 'database';

  try {
    const rows = await prisma.venture.findMany({
      orderBy: [{ rating: 'desc' }, { title: 'asc' }],
      take: 60,
      include: ventureWithRelations(),
    });
    ventures = rows.map(toVentureItem);
  } catch (error) {
    console.error('Failed to load ventures from the database:', error);
    source = 'fallback';
  }

  const categories = CATEGORY_REGISTRY;

  return (
    <main className="min-h-screen overflow-x-hidden bg-white pb-28 dark:bg-neutral-950">
      <GlobalDesktopHeader />
      <DesktopBreadcrumb label="Explore" />

      <ExploreFiltersProvider syncUrl>
        {/* 1. Sticky header — mobile search/category bar + desktop category bar */}
        <ExploreControlBar showBack />
        <ExploreSpecControls />

        {/* Compact page header (desktop; mobile chrome already shows the search bar) */}
        <section className="mx-auto hidden max-w-[1440px] px-4 pt-6 sm:px-6 md:block lg:px-10">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral-900 dark:text-white md:text-3xl">
            Explore Bali Adventures
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
            Not sure where to start? Browse by area and mood, then filter the full catalogue below.
          </p>
        </section>

        {/* Quick intent + staying-area shortcuts */}
        <ExploreIntentBar />

        {/* 2. Explore by Bali Region — horizontal slider on mobile, 4-grid on desktop */}
        <section
          aria-label="Explore by Bali Region"
          className="mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-10"
        >
          <h2 className="mb-3 font-heading text-lg font-bold text-neutral-900 dark:text-white">
            Explore by Bali Region
          </h2>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
            {REGIONS.map((region) => {
              const count = ventures.filter((v) => v.category === region.category).length;
              return (
                <Link
                  key={region.name}
                  href={`/experiences?q=${encodeURIComponent(region.query)}`}
                  className="group relative block w-[210px] shrink-0 snap-start overflow-hidden rounded-xl border border-border/60 ring-1 ring-transparent transition-shadow hover:ring-brand/60 active:ring-2 active:ring-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:w-auto"
                >
                  <div className="relative h-[118px] lg:h-auto lg:aspect-[4/3]">
                    <Image
                      src={coverForCategory(region.category)}
                      alt={region.name}
                      fill
                      sizes="(max-width: 1024px) 240px, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-neutral-800 shadow-sm backdrop-blur">
                      {count} {count === 1 ? 'adventure' : 'adventures'}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 p-3 text-sm font-bold text-white">
                      <MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                      <span className="line-clamp-1">{region.name}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Smart combo callout */}
        <section className="mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-10">
          <Link
            href="/experiences?category=Combo"
            className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm font-semibold text-[#111827] transition-colors hover:border-brand dark:border-[#FACC15]/30 dark:bg-[#181B20] dark:text-[#F9FAFB]"
          >
            <span className="min-w-0 flex-1">
              1 full day in Ubud? Combine ATV + Rafting with single pickup.
            </span>
            <span className="shrink-0 whitespace-nowrap font-bold text-[#111827] dark:text-[#FACC15]">
              See combos →
            </span>
          </Link>
        </section>

        {/* 3. Book Today, Go Today carousel + quick-filter discovery grid */}
        <section className="container mx-auto px-4 pb-12 pt-3">
          <h2 className="sr-only">All adventures</h2>
          {source === 'fallback' ? (
            <p className="py-8 text-center text-sm text-neutral-600" role="status">
              The catalogue is briefly unavailable — please refresh in a moment.
            </p>
          ) : ventures.length === 0 ? (
            <div className="py-16 text-center">
              <p className="mb-4 text-neutral-600">No adventures yet.</p>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-ink px-6 text-base font-semibold text-white hover:bg-neutral-900"
              >
                Back to home
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-4 hidden text-sm text-neutral-600 md:block">
                {ventures.length} curated adventures across {categories.length} categories.
              </p>
              <VentureExplorer ventures={ventures} mode="explore" hideControlBar showCurated={false} />
            </>
          )}
        </section>

        {/* Continue exploring (recently viewed) */}
        <RecentlyViewedBar />
      </ExploreFiltersProvider>
    </main>
  );
}