'use client';

import { useState } from 'react';
import { Car, Clock, MapPin, Users, Zap } from 'lucide-react';
import { useExploreFilters } from '@/components/features/ExploreFiltersProvider';
import { cn } from '@/utils/cn';

const INTENTS = [
  { key: 'half', label: 'Half-Day (< 4h)', icon: Clock },
  { key: 'family', label: 'Family Friendly', icon: Users },
  { key: 'today', label: 'Book Today, Go Today', icon: Zap },
  { key: 'transfer', label: 'Transfer Included', icon: Car },
] as const;

const AREAS = [
  'All Areas',
  'Ubud',
  'Canggu / Seminyak',
  'Kuta / Legian',
  'Sanur',
  'Nusa Dua / Jimbaran',
] as const;

/**
 * Quick intent chips + "Pickup from your hotel area" strip. Intents map to the
 * shared catalogue filters; the area strip highlights the pickup zone and turns
 * on "Transfer Included" for a specific area (basecamp self-drive for All Areas).
 */
export function ExploreIntentBar() {
  const {
    durationBucket,
    setDurationBucket,
    bestSellerOnly,
    setBestSellerOnly,
    transferIncluded,
    setTransferIncluded,
  } = useExploreFilters();
  const [area, setArea] = useState<string>('All Areas');

  const intentActive: Record<string, boolean> = {
    half: durationBucket === 'half',
    family: false,
    today: bestSellerOnly,
    transfer: transferIncluded,
  };

  const onIntent = (key: string) => {
    if (key === 'half') setDurationBucket(durationBucket === 'half' ? 'any' : 'half');
    if (key === 'today') setBestSellerOnly(!bestSellerOnly);
    if (key === 'transfer') setTransferIncluded(!transferIncluded);
    // 'family' is a discovery hint (no hard filter in the catalogue yet).
  };

  const onArea = (next: string) => {
    setArea(next);
    setTransferIncluded(next !== 'All Areas');
  };

  return (
    <section
      aria-label="Discovery shortcuts"
      className="mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-10"
    >
      {/* Quick intent chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {INTENTS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            aria-pressed={intentActive[key]}
            onClick={() => onIntent(key)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors',
              intentActive[key]
                ? 'border-[#FACC15] bg-[#FACC15] text-[#111827]'
                : 'border-border/60 bg-card text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Pickup / staying area strip */}
      <div className="mt-3 flex items-center gap-2">
        <span className="hidden shrink-0 items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:inline-flex">
          <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          Pickup from
        </span>
        <div className="no-scrollbar -mx-4 flex flex-1 gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {AREAS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={area === a}
              onClick={() => onArea(a)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                area === a
                  ? 'border-brand-ink bg-brand-ink text-brand'
                  : 'border-border/60 bg-card text-muted-foreground hover:text-foreground'
              )}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}