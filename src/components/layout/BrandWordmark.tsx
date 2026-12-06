import { BaliWildLogo } from '@/components/brand/BaliWildLogo';

interface BrandWordmarkProps {
  className?: string;
  /** @deprecated The full-block variant is gone; the mark is always two-tone. */
  solid?: boolean;
  /** Maps to `<BaliWildLogo forceDark />` for always-dark surfaces. */
  inverse?: boolean;
}

/**
 * @deprecated Use `<BaliWildLogo />` (the locked single source of truth).
 * Kept only as a thin, behaviour-compatible alias so existing call sites keep
 * rendering the exact same locked wordmark.
 */
export function BrandWordmark({ className, inverse = false }: BrandWordmarkProps) {
  return <BaliWildLogo forceDark={inverse} className={className} />;
}