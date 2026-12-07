'use client';

import { useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { VentureCard } from '@/components/ui/VentureCard';
import type { VentureItem } from '@/types/venture';

const PAGE_SIZE = 3;

interface RelatedAdventuresSliderProps {
  items: VentureItem[];
}

/**
 * Mobile: one-row horizontal scroll-snap rail with a peek of the next card (~80% width).
 * Desktop: 3 visible cards per slide (grid-cols-3), 2 slides for 6 items, driven by
 * arrow buttons or Left/Right keys. The outer wrapper clips overflow so the page
 * never scrolls horizontally.
 */
export function RelatedAdventuresSlider({ items }: RelatedAdventuresSliderProps) {
  const [slide, setSlide] = useState(0);
  const slideCount = Math.ceil(items.length / PAGE_SIZE);
  const canGoBack = slide > 0;
  const canGoForward = slide < slideCount - 1;
  const visibleItems = items.slice(slide * PAGE_SIZE, (slide + 1) * PAGE_SIZE);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft' && canGoBack) setSlide((value) => value - 1);
    if (event.key === 'ArrowRight' && canGoForward) setSlide((value) => value + 1);
  };

  return (
    <section id="related" className="overflow-x-hidden px-4 pb-10 pt-2" aria-labelledby="related-title">
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-4">
        <h2 id="related-title" className="font-heading text-lg font-bold text-neutral-900 dark:text-white">
          More adventures to explore
        </h2>
        <Link
          href="/explore"
          className="shrink-0 text-sm font-semibold text-brand-ink underline underline-offset-4 hover:text-brand dark:text-brand"
        >
          Explore all adventures →
        </Link>
      </div>

      {items.length === 0 ? null : (
        <>
          {/* Mobile: scroll-snap, ~80% width, next card peeks on the right. */}
          <div
            className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:hidden"
            aria-label="More adventures to explore"
            data-testid="related-mobile-rail"
          >
            {items.map((item, index) => (
              <div key={item.id} className="w-[80%] shrink-0 snap-start">
                <VentureCard
                  venture={item}
                  href={`/experiences/${item.id}/${item.slug}`}
                  eager={index === 0}
                />
              </div>
            ))}
          </div>

          {/* Desktop: 3 cards per slide (grid-cols-3), 2 slides for 6 items, keyboard + button controls. */}
          <div className="mx-auto hidden max-w-7xl md:block">
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                aria-label="Previous adventures"
                aria-controls="related-desktop-grid"
                disabled={!canGoBack}
                onClick={() => setSlide((value) => Math.max(0, value - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20 dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-medium text-neutral-500" aria-live="polite">
                {slide + 1} / {Math.max(1, slideCount)}
              </span>
              <button
                type="button"
                aria-label="Next adventures"
                aria-controls="related-desktop-grid"
                disabled={!canGoForward}
                onClick={() => setSlide((value) => Math.min(slideCount - 1, value + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20 dark:hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              id="related-desktop-grid"
              role="group"
              aria-label="More adventures to explore"
              tabIndex={0}
              onKeyDown={handleKeyDown}
              data-testid="related-desktop-grid"
              className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3"
            >
              {visibleItems.map((item, index) => (
                <VentureCard
                  key={item.id}
                  venture={item}
                  href={`/experiences/${item.id}/${item.slug}`}
                  eager={index === 0}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
