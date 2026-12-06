import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { MapPin } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { ExploreSpecControls } from '@/components/features/ExploreSpecControls';
import { VentureExplorer } from '@/components/features/VentureExplorer';
import { ExploreFiltersProvider } from '@/components/features/ExploreFiltersProvider';
import { CATEGORY_REGISTRY } from '@/lib/taxonomy';
import { toVentureItem, ventureWithRelations } from '@/lib/ventureMapper';
import type { VentureItem } from '@/types/venture';

/**
 * Explore — the App Shell's discovery destination. Curated discovery by area &
 * mood: a compact header, four visual region cards, then the quick-filterable
 * 4-column catalogue. Deliberately kept out of the index because /experiences is
 * the canonical SEO catalogue.
 */
export const metadata: Metadata = {
  title: 'Explore Bali Adventures | BaliWild',
  description: 'Browse every BaliWild adventure by area and mood — Ubud, Mount Batur, Nusa Penida and South Bali.',
  robots: { index: false, follow: true },
};

export const dynamic = 'force-dynamic';

const REGIONS = [
  { name: 'Ubud & Gianyar', query: 'Ubud', image: '/images/bali-wild-jambe2.jpg' },
  { name: 'Mount Batur & Kintamani', query: 'Batur', image: '/images/hero-bali.jpg' },
  { name: 'Nusa Penida & Lembongan', query: 'Nusa Penida', image: '/images/bali-wild-adv-tubing-1.jpg' },
  { name: 'Nusa Dua & South Bali', query: 'Nusa Dua', image: '/images/bali-wild-adv-tubing-3.jpg' },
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
    <main className="min-h-screen bg-white pb-24 dark:bg-neutral-950">
      <GlobalDesktopHeader />
      <DesktopBreadcrumb label="Explore" />

      {/* Compact editorial header */}
      <section className="mx-auto max-w-[1440px] px-4 pb-2 pt-4 sm:px-6 md:pt-6 lg:px-10">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral-900 dark:text-white md:text-3xl">
          Explore Bali Adventures
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
          Not sure where to start? Browse by area and mood, then filter the full catalogue below.
        </p>
      </section>

      {/* Browse by Bali region — 4 visual cards */}
      <section
        aria-label="Browse by region"
        className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-10"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REGIONS.map((region) => (
            <Link
              key={region.name}
              href={`/experiences?q=${encodeURIComponent(region.query)}`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-border/60"
            >
              <Image
                src={region.image}
                alt={region.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 p-4 text-sm font-bold text-white">
                <MapPin className="h-4 w-4 text-brand" aria-hidden="true" />
                {region.name}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <ExploreFiltersProvider syncUrl>
        <ExploreSpecControls />

        {/* Quick-filterable discovery grid */}
        <section className="container mx-auto px-4 pb-12">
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
              <VentureExplorer ventures={ventures} mode="explore" />
            </>
          )}
        </section>
      </ExploreFiltersProvider>
    </main>
  );
}