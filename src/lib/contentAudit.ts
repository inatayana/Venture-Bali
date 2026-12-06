/**
 * BaliWild — Content audit: orphan pages & cannibalisation (playbook §3.3)
 * -----------------------------------------------------------------------
 * Pure functions over already-loaded page data. No crawling, no network.
 */

export interface AuditPage {
  url: string;
  /** Markdown or HTML body used to detect outbound internal links. */
  content: string;
  /** Primary keyword the page targets, when known. */
  primaryKeyword?: string;
}

/** Extract internal absolute paths (/experiences/..., /blog/..., /activities/...). */
export function extractInternalLinks(content: string): string[] {
  const matches = content.match(/\/(?:experiences|blog|activities|adventures)\/[a-z0-9/_-]+/gi) ?? [];
  return Array.from(new Set(matches.map((link) => link.split(/[?#]/)[0].replace(/\/$/, ''))));
}

/**
 * Orphan pages = published URLs with zero inbound internal links from any other
 * page. The page's own URL never counts as an inbound link.
 */
export function findOrphans(pages: AuditPage[]): string[] {
  const linked = new Set<string>();
  for (const page of pages) {
    for (const link of extractInternalLinks(page.content)) {
      linked.add(link);
    }
  }
  return pages
    .filter((page) => !linked.has(page.url.replace(/\/$/, '')))
    .map((page) => page.url);
}

export interface CannibalGroup {
  keyword: string;
  urls: string[];
}

/** Group pages that target the same normalised primary keyword (>1 URL). */
export function findCannibalization(pages: AuditPage[]): CannibalGroup[] {
  const byKeyword = new Map<string, string[]>();
  for (const page of pages) {
    const keyword = page.primaryKeyword?.trim().toLowerCase();
    if (!keyword) continue;
    const urls = byKeyword.get(keyword) ?? [];
    urls.push(page.url);
    byKeyword.set(keyword, urls);
  }
  return Array.from(byKeyword.entries())
    .filter(([, urls]) => urls.length > 1)
    .map(([keyword, urls]) => ({ keyword, urls }));
}