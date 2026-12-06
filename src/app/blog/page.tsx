import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BlogIndexClient, type BlogCard } from '@/components/blog/BlogIndexClient';

export const metadata: Metadata = {
  title: 'Bali Adventure Guides & Field Notes | BaliWild',
  description:
    'Honest route tips, safety prep, and local insights written by our Ubud & Gianyar guides. Field-tested advice for ATV, rafting, tubing, trekking and more.',
  openGraph: {
    title: 'Bali Adventure Guides & Field Notes | BaliWild',
    description:
      'Honest route tips, safety prep, and local insights from our Ubud & Gianyar guides.',
    type: 'website',
  },
};

export const revalidate = 60;

interface ArticleRow {
  id: string;
  slug: string;
  title: unknown;
  metaDesc: unknown;
  content: string;
  tags: unknown;
  keywords: unknown;
  publishedAt: Date | null;
}

/** Reads an EN/ID JSON field (or plain string) as a single string. */
function readText(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    const obj = value as { en?: unknown; id?: unknown };
    if (typeof obj.en === 'string' && obj.en.trim()) return obj.en;
    if (typeof obj.id === 'string' && obj.id.trim()) return obj.id;
  }
  return '';
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === 'string');
}

interface CategoryDef {
  key: string;
  label: string;
  keywords: string[];
  image: string;
}

/** Ordered most-specific → least-specific so e.g. "white water" beats "water". */
const CATEGORY_DEFS: CategoryDef[] = [
  { key: 'atv', label: 'ATV', keywords: ['atv', 'quad', 'off-road', 'offroad', '4x4'], image: '/images/bali-wild-jambe1.jpg' },
  { key: 'rafting', label: 'Rafting', keywords: ['raft', 'white water', 'whitewater', 'ayung'], image: '/images/bali-wild-adv-tubing-1.jpg' },
  { key: 'tubing', label: 'River Tubing', keywords: ['tubing', 'tube'], image: '/images/bali-wild-adv-tubing-2.jpg' },
  { key: 'snorkeling', label: 'Snorkeling', keywords: ['snorkel', 'diving', 'dive'], image: '/images/hero-bali.jpg' },
  { key: 'canyoning', label: 'Canyoning', keywords: ['canyon', 'canyoning'], image: '/images/bali-wild-jambe3.jpg' },
  { key: 'trekking', label: 'Trekking', keywords: ['trek', 'hiking', 'hike', 'batur', 'volcano', 'waterfall', 'mount'], image: '/images/bali-wild-jambe4.jpg' },
  { key: 'cycling', label: 'Cycling', keywords: ['cycl', 'bike', 'bicycle', 'ebike'], image: '/images/bali-wild-jambe5.jpg' },
  { key: 'water', label: 'Water Sports', keywords: ['water', 'kayak', 'swim', 'paddle'], image: '/images/bali-wild-adv-tubing-3.jpg' },
];

const DEFAULT_CATEGORY: CategoryDef = {
  key: 'water',
  label: 'Water Sports',
  keywords: [],
  image: '/images/hero-bali.jpg',
};

function detectCategory(haystack: string): CategoryDef {
  const text = haystack.toLowerCase();
  for (const def of CATEGORY_DEFS) {
    if (def.keywords.some((k) => text.includes(k))) return def;
  }
  return DEFAULT_CATEGORY;
}

function coverFor(category: CategoryDef): string {
  return category.image;
}

/** Rough reading time from the markdown body (min 3 min). */
function computeReadingTime(content: string | null | undefined): number {
  if (!content) return 5;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.round(words / 200));
}

async function getArticles(): Promise<BlogCard[]> {
  try {
    const rows = (await prisma.article.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        metaDesc: true,
        content: true,
        tags: true,
        keywords: true,
        publishedAt: true,
      },
    })) as unknown as ArticleRow[];

    return rows.map((r) => {
      const title = readText(r.title);
      const excerpt = readText(r.metaDesc);
      const tagText = [...toStringArray(r.tags), ...toStringArray(r.keywords), r.slug].join(' ');
      const category = detectCategory(tagText);
      return {
        id: r.id,
        slug: r.slug,
        title,
        excerpt,
        categoryKey: category.key,
        categoryLabel: category.label,
        readTime: computeReadingTime(r.content),
        dateLabel: r.publishedAt
          ? new Date(r.publishedAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : '',
        image: coverFor(category),
      };
    });
  } catch (error) {
    console.error('Failed to load articles:', error);
    return [];
  }
}

export default async function BlogPage() {
  const articles = await getArticles();

  return (
    <>
      <GlobalDesktopHeader />
      <BlogIndexClient articles={articles} />
      <SiteFooter />
    </>
  );
}