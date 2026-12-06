import Link from 'next/link';
import {
  Bike,
  Compass,
  Droplets,
  Mountain,
  Route,
  Ship,
  Sparkles,
  Anchor,
  Zap,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import type { MegaCategorySlug } from '@/lib/taxonomy';
import { cn } from '@/utils/cn';

/** Monochrome line icon per category — no OS-dependent emoji in the catalogue. */
export const CATEGORY_ICONS: Readonly<Record<MegaCategorySlug | 'all', LucideIcon>> = {
  all: Compass,
  atv: Route,
  rafting: Waves,
  tubing: Droplets,
  cycling: Bike,
  trekking: Mountain,
  'water-sports': Ship,
  snorkeling: Anchor,
  extreme: Zap,
  combo: Sparkles,
};

export interface ExperienceCategoryTab {
  /** Empty string is the "All" tab. */
  slug: MegaCategorySlug | '';
  short: string;
  href: string;
  active: boolean;
}

/**
 * Horizontal, scrollable category navigation for /experiences.
 * Icons are line-art so the strip stays crisp and consistent across platforms;
 * the active pill uses the locked `bg-brand text-brand-ink` signal state.
 */
export function ExperiencesCategoryTabs({ tabs }: { tabs: readonly ExperienceCategoryTab[] }) {
  return (
    <nav
      aria-label="Browse adventures by category"
      className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 md:pt-5 lg:px-10"
    >
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = CATEGORY_ICONS[tab.slug || 'all'];
          return (
            <Link
              key={tab.slug || 'all'}
              href={tab.href}
              aria-current={tab.active ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
                tab.active
                  ? 'border-brand bg-brand text-brand-ink shadow-sm'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-brand-ink/50 hover:bg-brand/5 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-brand-ink/50'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>{tab.short}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
