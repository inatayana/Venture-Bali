/**
 * BaliWild — Article status workflow
 * ----------------------------------
 * Single source of truth for the editorial lifecycle, shared by the API routes,
 * the admin UI and tests. Legacy rows (status = null) derive their status from
 * `publishedAt` / `scheduledFor`, so the migration is backward compatible.
 */

export type ArticleStatus = 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
export type AdminRole = 'EDITOR' | 'ADMIN';

export interface StatusRow {
  status?: string | null;
  publishedAt?: Date | string | null;
  scheduledFor?: Date | string | null;
}

const ALL_STATUSES: readonly ArticleStatus[] = [
  'DRAFT',
  'IN_REVIEW',
  'PUBLISHED',
  'SCHEDULED',
  'ARCHIVED',
];

export function isArticleStatus(value: unknown): value is ArticleStatus {
  return typeof value === 'string' && (ALL_STATUSES as readonly string[]).includes(value);
}

function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Effective status for a row. A stored status always wins; otherwise the
 * legacy `publishedAt` / `scheduledFor` fields decide.
 */
export function effectiveStatus(row: StatusRow, now: Date = new Date()): ArticleStatus {
  if (isArticleStatus(row.status)) return row.status;

  const publishedAt = toDate(row.publishedAt);
  if (publishedAt && publishedAt <= now) return 'PUBLISHED';

  const scheduledFor = toDate(row.scheduledFor);
  if (scheduledFor && scheduledFor > now) return 'SCHEDULED';

  return 'DRAFT';
}

/** Allowed target statuses from a given status. */
export const STATUS_TRANSITIONS: Readonly<Record<ArticleStatus, readonly ArticleStatus[]>> = {
  DRAFT: ['IN_REVIEW', 'PUBLISHED', 'ARCHIVED'],
  IN_REVIEW: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
  PUBLISHED: ['ARCHIVED', 'DRAFT'],
  SCHEDULED: ['PUBLISHED', 'ARCHIVED', 'DRAFT'],
  ARCHIVED: ['DRAFT'],
};

/** Minimum role required to perform a transition. */
export function requiredRole(from: ArticleStatus, to: ArticleStatus): AdminRole {
  // Publishing, scheduling and archiving are ADMIN-only; drafting stays EDITOR.
  if (to === 'PUBLISHED' || to === 'ARCHIVED' || from === 'PUBLISHED' || from === 'SCHEDULED') {
    return 'ADMIN';
  }
  return 'EDITOR';
}

export interface TransitionResult {
  ok: boolean;
  reason?: string;
}

/** Pure transition check — no DB, safe to unit test. */
export function canTransition(
  from: ArticleStatus,
  to: ArticleStatus,
  role: AdminRole
): TransitionResult {
  if (from === to) return { ok: true };
  if (!STATUS_TRANSITIONS[from].includes(to)) {
    return { ok: false, reason: `Cannot move from ${from} to ${to}.` };
  }
  const needed = requiredRole(from, to);
  if (role !== needed && role !== 'ADMIN') {
    return { ok: false, reason: `Role ${role} cannot move ${from} to ${to} (needs ${needed}).` };
  }
  return { ok: true };
}