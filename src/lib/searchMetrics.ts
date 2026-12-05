/**
 * BaliWild — Search-performance summary (pure)
 * --------------------------------------------
 * Aggregates imported GSC/GA4 rows. No estimation: only what was imported.
 */

export interface SearchMetricRow {
  url: string;
  date: Date | string;
  source: string;
  impressions: number;
  clicks: number;
  ctr: number;
  position: number;
}

export interface SearchTotals {
  impressions: number;
  clicks: number;
  ctr: number;
  position: number;
  pages: number;
}

export interface SearchSummary {
  totals: SearchTotals;
  bySource: Record<string, SearchTotals>;
  topPages: Array<{ url: string; impressions: number; clicks: number; ctr: number; position: number }>;
}

interface Acc {
  impressions: number;
  clicks: number;
  positionWeighted: number;
  pages: Set<string>;
}

function acc(): Acc {
  return { impressions: 0, clicks: 0, positionWeighted: 0, pages: new Set() };
}

function finalize(a: Acc): SearchTotals {
  return {
    impressions: a.impressions,
    clicks: a.clicks,
    ctr: a.impressions > 0 ? a.clicks / a.impressions : 0,
    position: a.impressions > 0 ? a.positionWeighted / a.impressions : 0,
    pages: a.pages.size,
  };
}

/** Summarise rows into totals, per-source totals and the top pages by impressions. */
export function summarizeSearchMetrics(rows: SearchMetricRow[], limit = 10): SearchSummary {
  const all = acc();
  const sources = new Map<string, Acc>();
  const pages = new Map<string, Acc>();

  for (const row of rows) {
    for (const target of [all, sources.get(row.source) ?? sources.set(row.source, acc()).get(row.source)!, pages.get(row.url) ?? pages.set(row.url, acc()).get(row.url)!]) {
      target.impressions += row.impressions;
      target.clicks += row.clicks;
      target.positionWeighted += row.position * row.impressions;
      target.pages.add(row.url);
    }
  }

  const bySource: Record<string, SearchTotals> = {};
  for (const [source, a] of sources) bySource[source] = finalize(a);

  const topPages = Array.from(pages.entries())
    .map(([url, a]) => {
      const t = finalize(a);
      return { url, impressions: t.impressions, clicks: t.clicks, ctr: t.ctr, position: t.position };
    })
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit);

  return { totals: finalize(all), bySource, topPages };
}