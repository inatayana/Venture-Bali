import {
  effectiveStatus,
  canTransition,
  requiredRole,
  isArticleStatus,
  type ArticleStatus,
} from './articleStatus';

describe('isArticleStatus', () => {
  it('accepts known statuses and rejects the rest', () => {
    expect(isArticleStatus('DRAFT')).toBe(true);
    expect(isArticleStatus('PUBLISHED')).toBe(true);
    expect(isArticleStatus('nope')).toBe(false);
    expect(isArticleStatus(null)).toBe(false);
  });
});

describe('effectiveStatus', () => {
  const now = new Date('2026-12-05T00:00:00Z');

  it('prefers a stored status', () => {
    expect(effectiveStatus({ status: 'IN_REVIEW', publishedAt: null }, now)).toBe('IN_REVIEW');
  });

  it('derives PUBLISHED from a past publishedAt', () => {
    expect(effectiveStatus({ publishedAt: '2026-01-01T00:00:00Z' }, now)).toBe('PUBLISHED');
  });

  it('derives SCHEDULED from a future scheduledFor', () => {
    expect(effectiveStatus({ scheduledFor: '2027-01-01T00:00:00Z' }, now)).toBe('SCHEDULED');
  });

  it('defaults to DRAFT for legacy empty rows', () => {
    expect(effectiveStatus({}, now)).toBe('DRAFT');
  });
});

describe('canTransition', () => {
  it('allows EDITOR to send a draft to review', () => {
    expect(canTransition('DRAFT', 'IN_REVIEW', 'EDITOR')).toEqual({ ok: true });
  });

  it('blocks EDITOR from publishing', () => {
    const result = canTransition('IN_REVIEW', 'PUBLISHED', 'EDITOR');
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/needs ADMIN/);
  });

  it('allows ADMIN to publish', () => {
    expect(canTransition('IN_REVIEW', 'PUBLISHED', 'ADMIN')).toEqual({ ok: true });
  });

  it('rejects an undefined transition', () => {
    const result = canTransition('ARCHIVED', 'PUBLISHED', 'ADMIN');
    expect(result.ok).toBe(false);
  });

  it('treats a no-op transition as ok', () => {
    expect(canTransition('DRAFT', 'DRAFT', 'EDITOR')).toEqual({ ok: true });
  });
});

describe('requiredRole', () => {
  it('requires ADMIN for publish and archive', () => {
    expect(requiredRole('DRAFT', 'PUBLISHED')).toBe('ADMIN');
    expect(requiredRole('PUBLISHED', 'ARCHIVED')).toBe('ADMIN');
  });

  it('requires EDITOR for drafting moves', () => {
    expect(requiredRole('DRAFT', 'IN_REVIEW')).toBe('EDITOR');
    const statuses: ArticleStatus[] = ['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'];
    expect(statuses).toHaveLength(5);
  });
});