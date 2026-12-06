'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock } from 'lucide-react';
import { resolveCover } from '@/lib/coverImage';

export interface RecentlyViewedItem {
  id: string;
  slug: string;
  title: string;
  image?: string | null;
  category?: string | null;
}

export const RECENTLY_VIEWED_KEY = 'baliwild_recently_viewed';
const MAX_ITEMS = 12;

/** Push a product to the recently-viewed list (dedupe + cap). */
export function recordRecentlyViewed(item: RecentlyViewedItem): void {
  if (typeof window === 'undefined' || !item?.id || !item?.slug) return;
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? (parsed as RecentlyViewedItem[]) : [];
    const next = [item, ...list.filter((x) => x && x.id !== item.id)].slice(0, MAX_ITEMS);
    window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage errors */
  }
}

/** Invisible client component that records the current product view. */
export function RecentlyViewedTracker({ item }: { item: RecentlyViewedItem }) {
  useEffect(() => {
    recordRecentlyViewed(item);
  }, [item]);
  return null;
}

/** Compact "Continue exploring" rail — only shown when ≥1 product was viewed. */
export function RecentlyViewedBar() {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setItems(
          (parsed as RecentlyViewedItem[])
            .filter((x) => x && typeof x.id === 'string' && typeof x.slug === 'string')
            .slice(0, MAX_ITEMS)
        );
      }
    } catch {
      /* ignore */
    }
  }, []);

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Continue exploring"
      className="mx-auto max-w-[1440px] px-4 pb-8 pt-2 sm:px-6 lg:px-10"
    >
      <h2 className="mb-3 flex items-center gap-1.5 font-heading text-lg font-bold text-neutral-900 dark:text-white">
        <Clock className="h-4 w-4 text-brand" aria-hidden="true" />
        Continue exploring
      </h2>
      <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-1">
        {items.map((it) => (
          <Link
            key={it.id}
            href={`/experiences/${it.id}/${it.slug}`}
            className="group flex w-[240px] shrink-0 snap-start items-center gap-3 rounded-xl border border-border/60 bg-card p-2 transition-colors hover:border-brand"
          >
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={resolveCover(it.image, it.category)}
                alt={it.title}
                fill
                sizes="64px"
                className="object-cover"
              />
            </span>
            <span className="line-clamp-2 text-sm font-semibold text-foreground group-hover:text-brand">
              {it.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}