/**
 * BaliWild — Refresh queue (playbook §1.2 / §3)
 * --------------------------------------------
 * Turns content + decay inputs into an ordered backlog. Pure: the caller supplies
 * already-loaded rows, so this is unit-testable without a database.
 */

import { computeDecayScore, decayStatus, nextRefreshDate, type ContentType } from '@/lib/contentDecay';

export interface RefreshItem {
  url: string;
  title: string;
  contentType: ContentType;
  lastReviewedAt: Date | string | null;
  trafficTrend28d?: number;
  positionDelta?: number;
  brokenLinkRatio?: number;
}

export interface RefreshEntry {
  url: string;
  title: string;
  contentType: ContentType;
  decayScore: number;
  status: 'OK' | 'DUE' | 'DECAYING';
  reason: string;
}

function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));
}

/** Build the queue, highest decay first, then soonest refresh. */
export function buildRefreshQueue(items: RefreshItem[], now: Date = new Date()): RefreshEntry[] {
  const entries = items.map((item) => {
    const lastReviewed = toDate(item.lastReviewedAt);
    const daysSinceUpdate = lastReviewed ? Math.max(0, daysBetween(lastReviewed, now)) : 0;
    const decayScore = computeDecayScore({
      daysSinceUpdate,
      contentType: item.contentType,
      trafficTrend28d: item.trafficTrend28d,
      positionDelta: item.positionDelta,
      brokenLinkRatio: item.brokenLinkRatio,
    });
    const nextRefreshAt = lastReviewed ? nextRefreshDate(lastReviewed, item.contentType, now) : null;
    const status = decayStatus(decayScore, nextRefreshAt, now);

    const reasons: string[] = [];
    if (item.trafficTrend28d !== undefined && item.trafficTrend28d <= -0.2) {
      reasons.push('traffic down ≥20%');
    }
    if (item.positionDelta !== undefined && item.positionDelta <= -3) {
      reasons.push('position fell ≥3');
    }
    if (daysSinceUpdate > 0 && status === 'DUE') reasons.push('refresh overdue');
    if (status === 'DECAYING') reasons.push('high decay');

    return {
      url: item.url,
      title: item.title,
      contentType: item.contentType,
      decayScore,
      status,
      reason: reasons.length > 0 ? reasons.join(' · ') : 'monitor',
    };
  });

  return entries.sort(
    (a, b) => b.decayScore - a.decayScore || a.url.localeCompare(b.url)
  );
}