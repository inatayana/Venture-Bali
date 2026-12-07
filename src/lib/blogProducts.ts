import type { VentureItem } from '@/types/venture';

/** Real `/public/images/*.jpg` fallbacks per activity category (never SVG). */
export const CATEGORY_COVERS: Record<string, string> = {
  ATV: '/images/bali-wild-jambe1.jpg',
  Rafting: '/images/bali-wild-adv-tubing-1.jpg',
  'River Tubing': '/images/bali-wild-adv-tubing-2.jpg',
  Cycling: '/images/bali-wild-jambe5.jpg',
  Trekking: '/images/hero-bali.jpg',
  'Water Sports': '/images/bali-wild-adv-tubing-3.jpg',
  Snorkeling: '/images/bali-wild-adv-tubing-4.jpg',
  Canyoning: '/images/bali-wild-jambe3.jpg',
  Combo: '/images/bali-wild-adv-tubing-5.jpg',
};

export const DEFAULT_COVER = '/images/hero-bali.jpg';

export function coverForCategory(category?: string | null): string {
  if (category && CATEGORY_COVERS[category]) return CATEGORY_COVERS[category];
  return DEFAULT_COVER;
}

interface ArticleLike {
  slug: string;
  tags?: string[] | null;
  venture?: { category?: string | null } | null;
}

/**
 * Best-effort category for an article: the linked venture's category first,
 * then a keyword match against the article slug/tags.
 */
export function categoryFromArticle(article: ArticleLike): string | null {
  const linked = article.venture?.category;
  if (linked) return linked;
  const haystack = `${article.slug} ${(article.tags ?? []).join(' ')}`.toLowerCase();
  for (const category of Object.keys(CATEGORY_COVERS)) {
    const words = category.toLowerCase().split(' ').filter((w) => w.length > 2);
    if (words.some((w) => haystack.includes(w))) return category;
  }
  return null;
}

/** Active-only filter: keep products that are bookable right now. */
export function filterActiveProducts(items: VentureItem[]): VentureItem[] {
  return items.filter((item) => item.isAvailable === true);
}

/** Rough reading time from markdown body (min 3 min). */
export function readingTimeMinutes(content?: string | null): number {
  if (!content) return 5;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.round(words / 200));
}