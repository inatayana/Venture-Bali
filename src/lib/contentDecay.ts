/**
 * BaliWild — Content decay score (playbook §3.1)
 * ---------------------------------------------
 * Pure, deterministic. No traffic is invented: when GSC/GA4 data is absent the
 * caller passes `undefined` and only the freshness term contributes.
 */

export type ContentType = 'ARTICLE' | 'PRODUCT' | 'CATEGORY' | 'GUIDE' | 'LEGAL';

/** Refresh intervals in days (playbook §3.2). */
export const REFRESH_INTERVAL_DAYS: Readonly<Record<ContentType, number>> = {
  PRODUCT: 90,
  CATEGORY: 60,
  GUIDE: 90,
  ARTICLE: 180,
  LEGAL: 180,
};

export function refreshIntervalDays(type: ContentType): number {
  return REFRESH_INTERVAL_DAYS[type] ?? 180;
}

export interface DecayInput {
  daysSinceUpdate: number;
  contentType: ContentType;
  /** Fractional change in clicks vs previous 28 days, e.g. -0.18. */
  trafficTrend28d?: number;
  /** Change in average position (negative = fell). */
  positionDelta?: number;
  /** Broken internal links / total internal links. */
  brokenLinkRatio?: number;
}

/**
 * DecayScore = 100 × min(1,
 *   0.40 × (daysSinceUpdate / refreshInterval)
 * + 0.30 × max(0, −trafficTrend28d)
 * + 0.20 × max(0, −positionDelta / 5)
 * + 0.10 × brokenLinkRatio)
 */
export function computeDecayScore(input: DecayInput): number {
  const interval = refreshIntervalDays(input.contentType);
  const freshness = interval > 0 ? Math.max(0, input.daysSinceUpdate) / interval : 0;
  const traffic = Math.max(0, -(input.trafficTrend28d ?? 0));
  const position = Math.max(0, -(input.positionDelta ?? 0) / 5);
  const broken = Math.max(0, Math.min(1, input.brokenLinkRatio ?? 0));

  const raw = 0.4 * freshness + 0.3 * traffic + 0.2 * position + 0.1 * broken;
  return Math.round(100 * Math.min(1, raw));
}

/** Next refresh date from the last review + content-type interval. */
export function nextRefreshDate(
  lastReviewed: Date,
  contentType: ContentType,
  now: Date = new Date()
): Date {
  const base = Number.isNaN(lastReviewed.getTime()) ? now : lastReviewed;
  return new Date(base.getTime() + refreshIntervalDays(contentType) * 24 * 60 * 60 * 1000);
}

export type DecayStatus = 'OK' | 'DUE' | 'DECAYING';

/** OK when fresh, DUE when past the refresh date, DECAYING when score is high. */
export function decayStatus(
  score: number,
  nextRefreshAt: Date | null | undefined,
  now: Date = new Date()
): DecayStatus {
  if (nextRefreshAt && nextRefreshAt <= now) return 'DUE';
  if (score >= 60) return 'DECAYING';
  return 'OK';
}