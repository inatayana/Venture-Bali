/**
 * BaliWild — Growth overview (DB-backed)
 * --------------------------------------
 * Combines persisted KPIs with imported search performance, the decay/refresh
 * queue and the orphan/cannibalisation audit. Never invents traffic.
 */

import { prisma } from '@/lib/prisma';
import { getGrowthMetrics, type GrowthMetrics } from '@/lib/growthMetrics';
import { summarizeSearchMetrics, type SearchSummary } from '@/lib/searchMetrics';
import { buildRefreshQueue, type RefreshEntry } from '@/lib/refreshQueue';
import { findOrphans, findCannibalization, type CannibalGroup } from '@/lib/contentAudit';

export interface GrowthOverview {
  generatedAt: string;
  metrics: GrowthMetrics;
  search: SearchSummary;
  refreshQueue: RefreshEntry[];
  orphans: string[];
  cannibalization: CannibalGroup[];
}

function readTitle(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    const row = value as Record<string, unknown>;
    if (typeof row.en === 'string') return row.en;
    if (typeof row.id === 'string') return row.id;
  }
  return '(untitled)';
}

export async function getGrowthOverview(now: Date = new Date()): Promise<GrowthOverview> {
  const metrics = await getGrowthMetrics(now);

  const [metricRows, articles] = await Promise.all([
    prisma.searchMetric.findMany({ orderBy: { date: 'desc' }, take: 5000 }),
    prisma.article.findMany({
      where: { publishedAt: { not: null } },
      select: { slug: true, title: true, content: true, primaryKeyword: true, updatedAt: true, lastReviewedAt: true },
    }),
  ]);

  const search = summarizeSearchMetrics(
    metricRows.map((row) => ({
      url: row.url,
      date: row.date,
      source: row.source,
      impressions: row.impressions,
      clicks: row.clicks,
      ctr: row.ctr,
      position: row.position,
    }))
  );

  const pages = articles.map((article) => ({
    url: `/blog/${article.slug}`,
    content: article.content,
    primaryKeyword: article.primaryKeyword ?? undefined,
  }));

  const refreshQueue = buildRefreshQueue(
    articles.map((article) => ({
      url: `/blog/${article.slug}`,
      title: readTitle(article.title),
      contentType: 'ARTICLE' as const,
      lastReviewedAt: article.lastReviewedAt ?? article.updatedAt,
    })),
    now
  ).slice(0, 20);

  return {
    generatedAt: now.toISOString(),
    metrics,
    search,
    refreshQueue,
    orphans: findOrphans(pages),
    cannibalization: findCannibalization(pages),
  };
}