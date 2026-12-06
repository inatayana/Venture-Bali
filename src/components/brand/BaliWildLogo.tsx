import { cn } from '@/utils/cn';

export type BaliWildLogoSize = 'sm' | 'md' | 'lg';

const SIZE_TEXT: Record<BaliWildLogoSize, string> = {
  sm: 'text-base',
  md: 'text-2xl',
  lg: 'text-3xl sm:text-4xl',
};

const SIZE_BADGE: Record<BaliWildLogoSize, string> = {
  sm: 'px-1.5 py-0.5',
  md: 'px-2 py-0.5',
  lg: 'px-2.5 py-1',
};

interface BaliWildLogoProps {
  /** Visual scale. Omit to inherit the surrounding font size. */
  size?: BaliWildLogoSize;
  /**
   * Force the dark-surface palette even in Light Mode. Use on sections that are
   * always dark (e.g. the global footer).
   */
  forceDark?: boolean;
  className?: string;
}

/**
 * The ONE locked BaliWild wordmark.
 *
 * Two-part horizontal lockup: `BALI` (no box) + `WILD` inside a solid
 * `#FACC15` badge. Theme-adaptive:
 *   - Light: BALI `#111827`, WILD text `#FFFFFF` on `#FACC15`.
 *   - Dark / forceDark: BALI `#FFFFFF`, WILD text `#0F1115` on `#FACC15`.
 *
 * Do not hardcode `BALI`/`WILD` text or an SVG logo anywhere else — always use
 * this component so colours, centring and proportions stay locked.
 */
export function BaliWildLogo({ size, forceDark = false, className }: BaliWildLogoProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-heading font-extrabold uppercase leading-none tracking-wider',
        size ? SIZE_TEXT[size] : undefined,
        className
      )}
    >
      <span
        className={cn(
          forceDark ? 'text-[#FFFFFF]' : 'text-[#111827] dark:text-[#FFFFFF]'
        )}
      >
        BALI
      </span>
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-[3px] bg-[#FACC15] text-center leading-none',
          forceDark ? 'text-[#0F1115]' : 'text-[#FFFFFF] dark:text-[#0F1115]',
          size ? SIZE_BADGE[size] : 'px-2 py-0.5'
        )}
      >
        WILD
      </span>
    </span>
  );
}