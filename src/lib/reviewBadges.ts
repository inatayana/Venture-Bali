import { toDisplayPlatform, type ImportPlatform } from '@/lib/reviewImport';

export type ReviewSource = 'VERIFIED_BOOKING' | 'FOUNDING_GUEST' | 'IMPORTED';

export interface ReviewBadge {
  label: string;
  tone: 'verified' | 'early' | 'imported';
  platform?: ImportPlatform;
}

/**
 * One honest label per source. An imported review never claims a BaliWild
 * booking, even though it is published in the same unified feed.
 */
export function reviewBadge(
  source: ReviewSource | undefined,
  originalPlatform?: string | null
): ReviewBadge {
  if (source === 'FOUNDING_GUEST') return { label: 'Early guest', tone: 'early' };
  if (source === 'IMPORTED') {
    return { label: 'Imported review', tone: 'imported', platform: toDisplayPlatform(originalPlatform) };
  }
  return { label: 'Verified booking', tone: 'verified' };
}

/** Full badge text including the OTA name, e.g. "Imported review · Airbnb". */
export function reviewBadgeText(
  source: ReviewSource | undefined,
  originalPlatform?: string | null
): string {
  const badge = reviewBadge(source, originalPlatform);
  return badge.platform ? `${badge.label} · ${badge.platform}` : badge.label;
}
