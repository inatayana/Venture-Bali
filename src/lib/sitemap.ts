import { prisma } from '@/lib/prisma';
import { mockExperiences } from '@/data/mockExperiences';
import { CATEGORY_REGISTRY } from '@/lib/taxonomy';
import { getPublishedAdventurePages } from '@/lib/adventurePages';

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency?: 'daily' | 'weekly' | 'monthly';
  priority?: number;
  images?: string[];
}

function absolute(baseUrl: string, url: string): string {
  return /^https?:\/\//.test(url) ? url : `${baseUrl}${url}`;
}

function toGallery(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Next 14's metadata sitemap ignores image entries, so we render the XML
 * ourselves. Every product carries up to 8 gallery images for Google Images.
 */
export function renderSitemapXml(entries: readonly SitemapEntry[]): string {
  const hasImages = entries.some((entry) => (entry.images?.length ?? 0) > 0);
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${
      hasImages ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ''
    }>`,
  ];

  for (const entry of entries) {
    lines.push('<url>');
    lines.push(`<loc>${escapeXml(entry.url)}</loc>`);
    if (entry.lastModified) lines.push(`<lastmod>${entry.lastModified.toISOString()}</lastmod>`);
    if (entry.changeFrequency) lines.push(`<changefreq>${entry.changeFrequency}</changefreq>`);
    if (typeof entry.priority === 'number') lines.push(`<priority>${entry.priority}</priority>`);
    for (const image of entry.images ?? []) {
      lines.push('<image:image>');
      lines.push(`<image:loc>${escapeXml(image)}</image:loc>`);
      lines.push('</image:image>');
    }
    lines.push('</url>');
  }

  lines.push('</urlset>');
  return `${lines.join('\n')}\n`;
}

async function getExperiences(baseUrl: string): Promise<SitemapEntry[]> {
  try {
    const ventures = await prisma.venture.findMany({
      where: { isAvailable: true },
      select: { id: true, slug: true, imageUrl: true, gallery: true, updatedAt: true },
    });

    return ventures.map((venture) => {
      const images = Array.from(new Set([venture.imageUrl, ...toGallery(venture.gallery)]))
        .filter(Boolean)
        .slice(0, 8)
        .map((image) => absolute(baseUrl, image));

      return {
        url: `${baseUrl}/experiences/${venture.id}/${venture.slug}`,
        lastModified: venture.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
        images,
      };
    });
  } catch (error) {
    console.error('Sitemap: database unavailable, using the offline catalogue:', error);
    return mockExperiences.map((venture) => ({
      url: `${baseUrl}/experiences/${venture.id}/${venture.slug}`,
      lastModified: venture.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
      images: Array.from(new Set([venture.imageUrl, ...venture.gallery]))
        .filter(Boolean)
        .slice(0, 8)
        .map((image) => absolute(baseUrl, image)),
    }));
  }
}

async function getArticles(baseUrl: string): Promise<SitemapEntry[]> {
  try {
    const articles = await prisma.article.findMany({
      where: { publishedAt: { not: null } },
      select: { slug: true, publishedAt: true, updatedAt: true },
    });

    return articles.flatMap((article) =>
      article.publishedAt
        ? [
            {
              url: `${baseUrl}/blog/${article.slug}`,
              // Accurate lastmod: the last content edit, not the first publish.
              lastModified: article.updatedAt ?? article.publishedAt,
              changeFrequency: 'monthly' as const,
              priority: 0.7,
            },
          ]
        : []
    );
  } catch (error) {
    console.error('Sitemap: could not load articles:', error);
    return [];
  }
}

/**
 * Indexable static routes. `/explore` is deliberately excluded: it is the
 * app-shell browser and declares `robots: { index: false }`, so listing it in
 * the sitemap would contradict the page. `/experiences` is the canonical
 * catalogue and every category hub is listed explicitly.
 */
export function buildStaticSitemapEntries(baseUrl: string): SitemapEntry[] {
  const now = new Date();
  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/experiences`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/why-book-direct`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/adventures`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...CATEGORY_REGISTRY.map((category) => ({
      url: `${baseUrl}/activities/${category.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/refund`,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];
}

async function getAdventureGuides(baseUrl: string): Promise<SitemapEntry[]> {
  try {
    const pages = await getPublishedAdventurePages();
    return pages.map((page) => ({
      url: `${baseUrl}/adventures/${page.slug}`,
      lastModified: page.lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
  } catch (error) {
    console.error('Sitemap: could not load adventure guides:', error);
    return [];
  }
}

export async function buildSitemapEntries(baseUrl: string): Promise<SitemapEntry[]> {
  const [experiences, articles, adventureGuides] = await Promise.all([
    getExperiences(baseUrl),
    getArticles(baseUrl),
    getAdventureGuides(baseUrl),
  ]);

  return [
    ...buildStaticSitemapEntries(baseUrl),
    ...adventureGuides,
    ...experiences,
    ...articles,
  ];
}
