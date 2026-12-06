import { Leaf, ShieldCheck, Users } from 'lucide-react';
import { LOCAL_IMPACT_PILLARS, type LocalImpactIcon } from '@/lib/localImpact';
import { cn } from '@/utils/cn';

const ICONS: Record<LocalImpactIcon, typeof Users> = {
  users: Users,
  'shield-check': ShieldCheck,
  leaf: Leaf,
};

interface LocalImpactPillarsProps {
  /** `brand` adds the yellow signal used on the /why-book-direct impact section. */
  tone?: 'neutral' | 'brand';
}

/**
 * Renders the three shared local-impact pillars. Both /about and
 * /why-book-direct consume this component so their copy stays identical.
 */
export function LocalImpactPillars({ tone = 'neutral' }: LocalImpactPillarsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {LOCAL_IMPACT_PILLARS.map((pillar) => {
        const Icon = ICONS[pillar.icon];
        return (
          <article
            key={pillar.id}
            className={cn(
              'rounded-2xl border p-5 shadow-sm lg:p-6',
              tone === 'brand'
                ? 'border-amber-400/50 bg-card text-card-foreground shadow-sm dark:border-amber-400/40'
                : 'border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900'
            )}
          >
            <span
              className={cn(
                'inline-flex h-11 w-11 items-center justify-center rounded-xl',
                tone === 'brand'
                  ? 'bg-brand text-brand-ink'
                  : 'bg-brand/20 text-brand-ink dark:text-brand'
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className={cn('mt-4 font-heading text-lg font-bold', tone === 'brand' ? 'text-foreground' : undefined)}>
              {pillar.title}
            </h3>
            <p
              className={cn(
                'mt-2 text-sm leading-relaxed',
                tone === 'brand' ? 'text-muted-foreground' : 'text-neutral-600 dark:text-neutral-300'
              )}
            >
              {pillar.body}
            </p>
          </article>
        );
      })}
    </div>
  );
}
