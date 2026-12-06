/**
 * BaliWild — real photo cover resolution.
 *
 * Seeded products ship with `.svg` demo covers (e.g. "/images/atv-ubud.svg")
 * that carry a "Demo placeholder image" watermark. Those are NOT photography,
 * so the UI must swap them for a verified real `/public/images/*.jpg` photo
 * mapped from the product category. Operator Console uploads (real URLs) always
 * win.
 */

export const CATEGORY_COVERS: Record<string, string> = {
  ATV: '/images/bali-wild-jambe1.jpg',
  Rafting: '/images/bali-wild-adv-tubing-1.jpg',
  Tubing: '/images/bali-wild-adv-tubing-2.jpg',
  Cycling: '/images/bali-wild-jambe5.jpg',
  Trekking: '/images/hero-bali.jpg',
  'Water Sports': '/images/bali-wild-adv-tubing-3.jpg',
  Snorkeling: '/images/bali-wild-adv-tubing-4.jpg',
  Canyoning: '/images/bali-wild-jambe3.jpg',
  Combo: '/images/bali-wild-adv-tubing-5.jpg',
};

export const DEFAULT_COVER = '/images/hero-bali.jpg';

/** True when a cover URL is missing or a vector demo placeholder. */
export function isPlaceholderCover(url: string | null | undefined): boolean {
  if (!url) return true;
  const value = url.trim().toLowerCase();
  return value === '' || value.endsWith('.svg');
}

/** Real category photo for a product category (never an SVG placeholder). */
export function coverForCategory(category?: string | null): string {
  if (category && CATEGORY_COVERS[category]) return CATEGORY_COVERS[category];
  return DEFAULT_COVER;
}

/** Resolve the best real cover: operator upload → category photo → default. */
export function resolveCover(
  imageUrl: string | null | undefined,
  category?: string | null
): string {
  return isPlaceholderCover(imageUrl) ? coverForCategory(category) : (imageUrl as string);
}