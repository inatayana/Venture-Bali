/**
 * BaliWild — Taxonomy
 * ------------------------
 * Single source of truth for mega categories.
 *
 * GUARDRAIL (AGENTS.md §9): Core product scope is the 9 adventure categories.
 * V1.1 (Q1 2027) adds three non-adventure categories per CTO order:
 *   Cultural Experiences, Wellness & Spa, Private Transport.
 * Hotels, flights, pure transport rental (rent car/scooter as standalone),
 * and restaurants remain OUT OF SCOPE.
 *
 * Docs: docs/SEO_TAXONOMY.md, docs/PRODUCT_TITLE_CONSTITUTION.md
 */

export const MEGA_CATEGORIES = [
  'ATV & Off-Road',
  'Rafting',
  'River Tubing',
  'Cycling',
  'Trekking & Hiking',
  'Water Sports',
  'Snorkeling & Diving',
  'Extreme Adventures',
  'Adventure Combo Packages',
  'Cultural Experiences',
  'Wellness & Spa',
  'Private Transport',
] as const;

export type MegaCategory = (typeof MEGA_CATEGORIES)[number];

/**
 * Short labels used in the UI (filter chips, badges, breadcrumbs).
 * Index-aligned with MEGA_CATEGORIES.
 */
export const MEGA_CATEGORY_SHORT_LABELS = [
  'ATV',
  'Rafting',
  'Tubing',
  'Cycling',
  'Trekking',
  'Water Sports',
  'Snorkeling',
  'Canyoning',
  'Combo',
  'Cultural',
  'Wellness',
  'Transport',
] as const;

export type MegaCategoryShortLabel = (typeof MEGA_CATEGORY_SHORT_LABELS)[number];

/**
 * Lowercase slug per category — used for URLs, filters and analytics.
 */
export const MEGA_CATEGORY_SLUGS = [
  'atv',
  'rafting',
  'tubing',
  'cycling',
  'trekking',
  'water-sports',
  'snorkeling',
  'extreme',
  'combo',
  'cultural',
  'wellness',
  'transport',
] as const;

export type MegaCategorySlug = (typeof MEGA_CATEGORY_SLUGS)[number];

interface CategoryDescriptor {
  /** Canonical name, as written in docs/SEO_TAXONOMY.md */
  readonly canonical: MegaCategory;
  /** Short UI label */
  readonly short: MegaCategoryShortLabel;
  /** Short emoji used by the category quick menu (breadcrumb dropdown). */
  readonly emoji: string;
  /** URL / filter slug */
  readonly slug: MegaCategorySlug;
  /** Extra search terms that map to this category */
  readonly aliases: readonly string[];
  /** SEO-friendly description for category landing pages */
  readonly description?: string;
}

/** Alias for external consumers (e.g., SEO helpers). */
export type CategoryDef = CategoryDescriptor;

export const CATEGORY_REGISTRY: readonly CategoryDescriptor[] = [
  {
    canonical: 'ATV & Off-Road',
    short: 'ATV',
    emoji: '🏍️',
    slug: 'atv',
    aliases: ['atv', 'quad bike', 'buggy', 'off-road', 'offroad', 'utv'],
    description: 'Race through Bali\'s jungles and rice terraces on powerful ATVs. Guided tours for all skill levels, from beginner tracks to extreme off-road challenges.',
  },
  {
    canonical: 'Rafting',
    short: 'Rafting',
    emoji: '🛶',
    slug: 'rafting',
    aliases: ['rafting', 'white water', 'whitewater', 'river rafting'],
    description: 'Conquer Bali\'s wild rivers — Ayung, Telaga Waja, and Melangit. Professional guides, safety gear included, rapids from Class II to IV.',
  },
  {
    canonical: 'River Tubing',
    short: 'Tubing',
    emoji: '🛝',
    slug: 'tubing',
    aliases: ['tubing', 'water tubing', 'river tubing', 'cave tubing'],
    description: 'Drift down scenic rivers on inflatable tubes. Relaxed flows through jungle canyons and caves — perfect for families and couples.',
  },
  {
    canonical: 'Cycling',
    short: 'Cycling',
    emoji: '🚴',
    slug: 'cycling',
    aliases: ['cycling', 'bike', 'biking', 'downhill cycling', 'mountain bike'],
    description: 'Explore Bali on two wheels — downhill volcanic trails, coastal roads, and village paths. E-bike and mountain bike tours with local guides.',
  },
  {
    canonical: 'Trekking & Hiking',
    short: 'Trekking',
    emoji: '🥾',
    slug: 'trekking',
    aliases: ['trekking', 'hiking', 'trek', 'sunrise trek', 'volcano hike'],
    description: 'Hike Bali\'s iconic peaks — Mount Batur sunrise trek, Mount Agung, and jungle waterfalls. Experienced guides, breakfast included.',
  },
  {
    canonical: 'Water Sports',
    short: 'Water Sports',
    emoji: '🏄',
    slug: 'water-sports',
    aliases: ['water sports', 'watersports', 'jet ski', 'jetski', 'banana boat', 'parasailing'],
    description: 'Adrenaline on the ocean — jet ski, parasailing, banana boat, flyboard, and sea walker. Tanjung Benoa and Nusa Dua locations.',
  },
  {
    canonical: 'Snorkeling & Diving',
    short: 'Snorkeling',
    emoji: '🤿',
    slug: 'snorkeling',
    aliases: ['snorkeling', 'snorkel', 'diving', 'scuba', 'freediving', 'manta'],
    description: 'Discover Bali\'s underwater world — coral reefs at Nusa Penida, manta rays, shipwrecks at Tulamben, and vibrant marine life at Amed.',
  },
  {
    canonical: 'Extreme Adventures',
    short: 'Canyoning',
    emoji: '⚡',
    slug: 'extreme',
    aliases: ['extreme', 'canyoning', 'zipline', 'paragliding', 'cliff jumping'],
    description: 'Push your limits — canyoning through waterfalls, ziplining over valleys, paragliding above cliffs, and cliff jumping at hidden spots.',
  },
  {
    canonical: 'Adventure Combo Packages',
    short: 'Combo',
    emoji: '🎯',
    slug: 'combo',
    aliases: ['combo', 'package', 'combo package', 'multi activity', 'full day'],
    description: 'Maximize your day with multi-activity packages — ATV + rafting, tubing + zipline, trekking + waterfall. Best value for adventure seekers.',
  },
  {
    canonical: 'Cultural Experiences',
    short: 'Cultural',
    emoji: '🎭',
    slug: 'cultural',
    aliases: ['cultural', 'culture', 'village', 'workshop', 'silver', 'jewelry', 'night market', 'culinary', 'melukat', 'purification'],
    description: 'Authentic Balinese culture — silver jewelry workshops, night market food tours, traditional village compounds, and melukat purification ceremonies.',
  },
  {
    canonical: 'Wellness & Spa',
    short: 'Wellness',
    emoji: '🧖',
    slug: 'wellness',
    aliases: ['wellness', 'spa', 'massage', 'nails', 'beauty', 'private chef', 'photographer', 'healing', 'balian', 'spa treatment'],
    description: 'In-villa wellness and recovery — massage, spa, nails and beauty care, private chef, personal photographer, and traditional Balinese healing.',
  },
  {
    canonical: 'Private Transport',
    short: 'Transport',
    emoji: '🚗',
    slug: 'transport',
    aliases: ['transport', 'transfer', 'private car', 'charter', 'airport transfer', 'car charter', 'driver', 'chauffeur'],
    description: 'Door-to-door private transport — airport transfers, private car charters with licensed drivers, and corridor tour transport.',
  },
] as const;

/** Flat list of short labels — used by the homepage filter chips. */
export const CATEGORY_FILTERS: readonly MegaCategoryShortLabel[] =
  MEGA_CATEGORY_SHORT_LABELS;

/** Every accepted category token (canonical names, short labels, slugs, aliases) — lowercased. */
export const ALL_CATEGORY_TOKENS: readonly string[] = CATEGORY_REGISTRY.flatMap((c) =>
  [c.canonical, c.short, c.slug, ...c.aliases].map((token) => token.toLowerCase())
);

/**
 * Categories that are explicitly OUT OF SCOPE (AGENTS.md §9).
 * Kept as a blocklist so ingestion/validation can reject them loudly.
 */
export const FORBIDDEN_CATEGORY_TOKENS: readonly string[] = [
  'hotel',
  'hotels',
  'accommodation',
  'villa',
  'resort',
  'hostel',
  'flight',
  'flights',
  'airplane',
  'car rental',
  'rent car',
  'rent car only',
  'scooter rental',
  'motorbike rental',
  'restaurant',
  'restaurants',
  'dining',
  'spa',
  'massage',
  'tour guide only',
];

/**
 * Emoji icon per short category label — used by the filter chips and badges.
 * ⚠️  Icons are UI-only. They must NEVER appear in product titles
 *     (see src/lib/titleValidator.ts, rule 8).
 */
export const CATEGORY_ICONS: Readonly<Record<string, string>> = {
  ATV: '🏍️',
  Rafting: '🛶',
  Tubing: '🛝',
  Cycling: '🚴',
  Trekking: '🥾',
  'Water Sports': '🏄',
  Snorkeling: '🤿',
  Canyoning: '⚡',
  Combo: '🎯',
};

/**
 * Check whether a category string maps to one of the 9 allowed mega categories.
 * Matching is case-insensitive and tolerates surrounding whitespace.
 */
export function isAllowedCategory(category: string): boolean {
  const normalized = category.trim().toLowerCase();
  if (normalized === '') return false;
  return ALL_CATEGORY_TOKENS.includes(normalized);
}

/**
 * Resolve any accepted category token to its canonical descriptor.
 * Returns null when the category is not allowed.
 */
export function resolveCategory(category: string): CategoryDescriptor | null {
  const normalized = category.trim().toLowerCase();
  return (
    CATEGORY_REGISTRY.find(
      (c) =>
        c.canonical.toLowerCase() === normalized ||
        c.short.toLowerCase() === normalized ||
        c.slug.toLowerCase() === normalized ||
        c.aliases.includes(normalized)
    ) ?? null
  );
}

/**
 * Detect categories that violate the product guardrail.
 * Used by the admin/ingestion validation layer.
 */
export function findForbiddenCategories(category: string): string[] {
  const normalized = category.trim().toLowerCase();
  return FORBIDDEN_CATEGORY_TOKENS.filter(
    (token) => normalized === token || normalized.includes(token)
  );
}
