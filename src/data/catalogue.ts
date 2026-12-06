/**
 * BaliWild — Master Product Catalogue
 * ---------------------------------------
 * The single source of truth for the demo catalogue: 9 ventures (one per
 * adventure mega category), each with Self Drive and Private Transfer
 * variants, pax-based price tiers, slot times and add-ons.
 *
 * WHY THIS MODULE EXISTS
 * ----------------------
 * `prisma/seed.ts` writes this catalogue to the database and
 * `src/data/mockExperiences.ts` serves it as the offline fallback for demo
 * and preview builds. Both read the same definitions, so the mock can never
 * drift away from what the seed actually produces.
 *
 * This module is PURE DATA — it has no runtime imports on purpose, so it can
 * be loaded by the Node-native TypeScript seed runner as well as by the
 * Next.js bundle. The category labels are kept in sync with
 * `src/lib/taxonomy.ts` by `src/data/catalogue.test.ts`.
 *
 * Docs: docs/MASTER_PRODUCT_CATALOG.md, docs/SEO_TAXONOMY.md,
 *       docs/BOOKING_ARCHITECTURE.md, docs/PRODUCT_TITLE_CONSTITUTION.md
 */

// ============ CATEGORY LABELS ============
// Kept as plain strings so this module stays dependency-free.
// `src/data/catalogue.test.ts` asserts they match src/lib/taxonomy.ts.
export const CATALOGUE_CATEGORIES = [
  'ATV',
  'Rafting',
  'Tubing',
  'Cycling',
  'Trekking',
  'Water Sports',
  'Snorkeling',
  'Canyoning',
  'Combo',
] as const;

// ============ CONSTANTS ============

// Short category labels are the single source of truth (src/lib/taxonomy.ts).
// The DB stores the short label so the homepage filter chips match directly.
export const TAXONOMY = {
  ATV: CATALOGUE_CATEGORIES[0],
  RAFTING: CATALOGUE_CATEGORIES[1],
  TUBING: CATALOGUE_CATEGORIES[2],
  CYCLING: CATALOGUE_CATEGORIES[3],
  TREKKING: CATALOGUE_CATEGORIES[4],
  WATER_SPORTS: CATALOGUE_CATEGORIES[5],
  SNORKELING: CATALOGUE_CATEGORIES[6],
  EXTREME: CATALOGUE_CATEGORIES[7],
  COMBO: CATALOGUE_CATEGORIES[8],
} as const;

export const TENANT_DOMAIN = 'baliwild.com';
export const TENANT_NAME = 'BaliWild';
export const TENANT_THEME = '#000000';

// Pickup zones.
// `surchargeIdr`      — Charter price PER VEHICLE for PRIVATE_TRANSFER
//                       (driver + fuel; BaliWild field rate: Ubud 500K).
// `surchargePerPaxIdr`— fee PER PERSON for SHARED_TRANSFER shuttles
//                       (0 = included; South zones 224K / 320K per guest).
// Core Area and South zones are bookable; Outer is disabled (custom quote only).
export const PICKUP_ZONES = [
  {
    name: 'Core Area — Ubud & Gianyar',
    areaType: 'ZONE_1' as const,
    surchargeIdr: 500000,
    surchargePerPaxIdr: 0,
    isCustomQuote: false,
    vehicleMaxPax: 6,
  },
  {
    name: 'South Zone 1 — Kuta, Seminyak, Canggu, Sanur',
    areaType: 'ZONE_2' as const,
    surchargeIdr: 700000,
    surchargePerPaxIdr: 224000,
    isCustomQuote: false,
    vehicleMaxPax: 6,
  },
  {
    name: 'South Zone 2 — Nusa Dua, Jimbaran, Uluwatu',
    areaType: 'ZONE_3' as const,
    surchargeIdr: 800000,
    surchargePerPaxIdr: 320000,
    isCustomQuote: false,
    vehicleMaxPax: 6,
  },
  {
    name: 'Outer Area — Amed, Lovina, Pemuteran, Tulamben',
    areaType: 'ZONE_4' as const,
    surchargeIdr: 0,
    surchargePerPaxIdr: 0,
    isCustomQuote: true,
    vehicleMaxPax: 6,
  },
];

export const VEHICLE_CLASSES = [
  {
    name: 'STANDARD_SUV' as const,
    label: 'Standard SUV · up to 5 pax',
    description: 'Avanza/Xenia, comfortable for small groups',
    vehicleMaxPax: 5,
    deltaIdr: 0,
    sortOrder: 1,
  },
  {
    name: 'PREMIUM_MPV' as const,
    label: 'Premium MPV (Toyota Innova) · up to 6 pax',
    description:
      'Toyota Innova charter — the delta is the charter DIFFERENCE vs the standard SUV (carter 1.000.000 − 500.000).',
    vehicleMaxPax: 6,
    deltaIdr: 500000,
    sortOrder: 2,
  },
  {
    name: 'MINIVAN' as const,
    label: 'Minivan HIACE · up to 14 pax',
    description:
      'HIACE charter for large groups — delta = charter difference vs the standard SUV (carter 1.200.000 − 500.000).',
    vehicleMaxPax: 14,
    deltaIdr: 700000,
    sortOrder: 3,
  },
];

export const LOCATIONS = [
  {
    key: 'ubud',
    name: 'Tegallalang, Ubud, Gianyar, Bali',
    region: 'Gianyar',
    latitude: -8.4312,
    longitude: 115.2791,
  },
  {
    key: 'kintamani',
    name: 'Kintamani, Bangli, Bali',
    region: 'Bangli',
    latitude: -8.2425,
    longitude: 115.5087,
  },
  {
    key: 'nusa-penida',
    name: 'Nusa Penida Island, Klungkung, Bali',
    region: 'Klungkung',
    latitude: -8.7301,
    longitude: 115.5328,
  },
  {
    key: 'sayan',
    name: 'Sayan, Ubud, Gianyar, Bali',
    region: 'Gianyar',
    latitude: -8.4937,
    longitude: 115.2506,
  },
  {
    key: 'jatiluwih',
    name: 'Jatiluwih, Tabanan, Bali',
    region: 'Tabanan',
    latitude: -8.4386,
    longitude: 115.1503,
  },
  {
    key: 'karangasem',
    name: 'Karangasem, Bali',
    region: 'Karangasem',
    latitude: -8.4889,
    longitude: 115.6133,
  },
  {
    key: 'kuta',
    name: 'Kuta, Badung, Bali',
    region: 'Badung',
    latitude: -8.7223,
    longitude: 115.1686,
  },
  {
    key: 'nusa-dua',
    name: 'Nusa Dua, Badung, Bali',
    region: 'Badung',
    latitude: -8.8007,
    longitude: 115.2288,
  },
  {
    key: 'pangandaran',
    name: 'Pangandaran, West Java',
    region: 'Pangandaran',
    latitude: -7.6151,
    longitude: 108.4761,
  },
  {
    key: 'blue-lagoon',
    name: 'Blue Lagoon, Abiansemal, Bali',
    region: 'Badung',
    latitude: -8.6367,
    longitude: 115.3851,
  },
];

// Slot times shared by most activities.
// Format matches the display convention already used in the UI
// (src/data/mockExperiences.ts → "06:00 AM").
export const DEFAULT_SLOTS = [
  { time: '06:00 AM', maxCapacity: 10 },
  { time: '08:00 AM', maxCapacity: 10 },
  { time: '10:00 AM', maxCapacity: 10 },
  { time: '01:00 PM', maxCapacity: 10 },
  { time: '03:00 PM', maxCapacity: 10 },
  { time: '05:00 PM', maxCapacity: 10 },
];

/**
 * Tubing departures follow operating hours 08:00–16:00 WITA.
 * The last start is `16:00 − duration`, so longer packages sell fewer slots:
 *   3 hrs → last start 13:00 · 4 hrs → 12:00 · 6 hrs → 10:00.
 */
export const TUBING_SLOTS = {
  THREE_HOURS: ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM'],
  FOUR_HOURS: ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'],
  SIX_HOURS: ['08:00 AM', '09:00 AM', '10:00 AM'],
} as const;

function toSlots(times: readonly string[]): SlotSeed[] {
  return times.map((time) => ({ time, maxCapacity: 10 }));
}

// ============ MEETING POINTS ============
// Exact base-camp locations for SELF_DRIVE guests. Generic place names only —
// never vendor names (docs/OPERATION_CONTRACT.md).
export const MEETING_POINTS: Record<
  string,
  { name: string; latitude: number; longitude: number }
> = {
  'ubud-atv-jungle-ride': {
    name: 'Ubud ATV Base Camp — Payangan',
    latitude: -8.435,
    longitude: 115.272,
  },
  'ayung-river-white-water-rafting': {
    name: 'Ayung River Base Camp — Kedewatan',
    latitude: -8.478,
    longitude: 115.247,
  },
  'ubud-river-tubing-adventure': {
    name: 'Kelan River Base Camp — Tampaksiring',
    latitude: -8.427,
    longitude: 115.312,
  },
  'kintamani-ubud-downhill-cycling': {
    name: 'Kintamani Cycling Start — Pinggan',
    latitude: -8.317,
    longitude: 115.33,
  },
  'mount-batur-sunrise-trekking': {
    name: 'Mount Batur Trailhead — Toya Bungkah',
    latitude: -8.253,
    longitude: 115.397,
  },
  'nusa-dua-water-sports-package': {
    name: 'Tanjung Benoa Water Sports Centre',
    latitude: -8.756,
    longitude: 115.211,
  },
  'nusa-penida-snorkeling': {
    name: 'Toyapakeh Jetty — Nusa Penida',
    latitude: -8.7,
    longitude: 115.464,
  },
  'bali-waterfall-canyoning-adventure': {
    name: 'Gitgit Canyoning Base — Buleleng',
    latitude: -8.193,
    longitude: 115.123,
  },
  'ubud-atv-ayung-rafting-combo': {
    name: 'Ubud Combo Base Camp — Kedewatan',
    latitude: -8.47,
    longitude: 115.26,
  },
};

// ============ SAFETY GUIDELINES ============
// Structured requirements per product, shown in the Safety & requirements card.
export const SAFETY_INFO: Record<
  string,
  { minAge: number; maxWeightKg: number; briefing: string }
> = {
  'ubud-atv-jungle-ride': {
    minAge: 12,
    maxWeightKg: 120,
    briefing: 'Helmet fitting and a full safety briefing before every ride. Closed shoes are required.',
  },
  'ayung-river-white-water-rafting': {
    minAge: 7,
    maxWeightKg: 120,
    briefing: 'Life-jacket fitting and paddle briefing before launch. Swimming is not required but recommended.',
  },
  'ubud-river-tubing-adventure': {
    minAge: 6,
    maxWeightKg: 100,
    briefing: 'Life-jacket and tube briefing at the river gate. Lifeguards are stationed at entry and exit.',
  },
  'kintamani-ubud-downhill-cycling': {
    minAge: 12,
    maxWeightKg: 110,
    briefing: 'Helmet fitting and braking briefing before the descent. Moderate fitness required.',
  },
  'mount-batur-sunrise-trekking': {
    minAge: 10,
    maxWeightKg: 120,
    briefing: 'Headlamp and trekking briefing at the trailhead. Basic fitness required for the sunrise ascent.',
  },
  'nusa-dua-water-sports-package': {
    minAge: 10,
    maxWeightKg: 100,
    briefing: 'Life-jacket and equipment briefing before each activity. Some rides require swimming ability.',
  },
  'nusa-penida-snorkeling': {
    minAge: 8,
    maxWeightKg: 100,
    briefing: 'Life-jacket and snorkel briefing before entering the water. Swimming ability recommended.',
  },
  'bali-waterfall-canyoning-adventure': {
    minAge: 15,
    maxWeightKg: 100,
    briefing: 'Harness and rope briefing by certified guides. Strong fitness and comfort with heights required.',
  },
  'ubud-atv-ayung-rafting-combo': {
    minAge: 12,
    maxWeightKg: 110,
    briefing: 'Separate safety briefings for the ATV and rafting sessions. Closed shoes and swimwear required.',
  },
};

// ============ COUPONS ============
export type CouponSeed = {
  code: string;
  label: string;
  discountPercent: number;
  minPax: number;
  validFrom: Date | null;
  validUntil: Date | null;
  isActive: boolean;
  usageLimit: number | null;
};

/**
 * Launch coupon. Promo prices and coupons never stack: the coupon applies to
 * packages sold at list price (see docs/BOOKING_ARCHITECTURE.md §5).
 */
export const COUPONS: CouponSeed[] = [
  {
    code: 'TRYBALI2026',
    label: 'Try Bali 2026 — 20% off · 6–31 Dec 2026',
    discountPercent: 20,
    minPax: 1,
    validFrom: new Date('2026-12-06T00:00:00.000Z'),
    validUntil: new Date('2026-12-31T23:59:59.000Z'),
    isActive: true,
    usageLimit: 100,
  },
];

// ============ TYPE HELPERS ============

export type PriceTierSeed = {
  minPax: number;
  maxPax: number;
  pricePerPax: number;
  pricingModel?: 'FLAT_PER_GUEST' | 'AGE_TIERED';
  kidsPricePerPax?: number;
  youthPricePerPax?: number;
};

export type AddonSeed = {
  name: string;
  price: number;
  description: string;
  requiresTransfer: boolean;
  isCombo: boolean;
};

export type SlotSeed = { time: string; maxCapacity: number };

export type VariantSeed = {
  title: string;
  shortDescription: string;
  badge: string | null;
  /** Transport / tier badge shown on the catalogue card. */
  transportBadge?: string;
  /** Gallery image shown when this package is selected. */
  imageUrl?: string;
  /** Human duration for this variant; falls back to the venture duration. */
  duration?: string;
  /** Package-level inclusions; empty falls back to the venture lists. */
  inclusions?: string[];
  /** Package-level exclusions; empty falls back to the venture lists. */
  exclusions?: string[];
  /** Optional minimum spend enforced by the pricing engine (IDR). */
  minimumSpendIdr?: number | null;
  /** Derived from the title when omitted (Private Transfer / Shared Transfer / else Self Drive). */
  fulfillmentMode?: 'SELF_DRIVE' | 'SHARED_TRANSFER' | 'PRIVATE_TRANSFER';
  /**
   * Locks the package to a pickup zone (areaType). The booking sheet preselects
   * that zone; the zone surcharge is still applied once by the pricing engine.
   */
  pickupZoneAreaType?: 'ZONE_1' | 'ZONE_2' | 'ZONE_3' | 'ZONE_4';
  /** Flat promo price per pax (IDR). Replaces the tier price when lower. */
  promoPriceIdr?: number | null;
  operationNotes?: string | null;
  sortOrder?: number;
  /** Departure slots for this variant; falls back to DEFAULT_SLOTS. */
  slots?: SlotSeed[];
  priceTiers: PriceTierSeed[];
  blackoutDates: string[];
  addons: AddonSeed[];
};

/**
 * The single derivation used by the seed, the mock catalogue and the tests.
 * Variants that do not declare a mode fall back to their title.
 */
export function resolveFulfillmentMode(
  variant: Pick<VariantSeed, 'title' | 'fulfillmentMode'>
): 'SELF_DRIVE' | 'SHARED_TRANSFER' | 'PRIVATE_TRANSFER' {
  if (variant.fulfillmentMode) return variant.fulfillmentMode;
  if (/shared/i.test(variant.title)) return 'SHARED_TRANSFER';
  if (/private/i.test(variant.title)) return 'PRIVATE_TRANSFER';
  return 'SELF_DRIVE';
}

export type VentureSeed = {
  slug: string;
  title: string;
  hook3Sec: string;
  shortDescription: string;
  /** Long-form product copy (about / what to expect / included / expected). */
  longDescription?: string;
  duration: string;
  badge: string | null;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: {
    time: string;
    activity: string;
    durationMinutes?: number;
    duration?: string;
  }[];
  essentialInfo: {
    perfectFor: string[];
    whatToBring: string[];
    knowBeforeYouGo: string[];
  };
  faqs: { question: string; answer: string }[];
  languages: string[];
  category: string;
  subcategory: string | null;
  primaryKeyword: string;
  destination: string;
  secondaryKeywords: string[];
  searchTags: string[];
  difficulty: 'EASY' | 'MODERATE' | 'CHALLENGING';
  suitableFor: string[];
  imageUrl: string;
  gallery: string[];
  rating: number;
  locationKey: string;
  variants: VariantSeed[];
};

// ============ ADD-ON CATALOG ============
// Reusable add-ons offered across products (per-product availability is set
// in the variant definitions below).

export const ADDON_PHOTOGRAPHY: AddonSeed = {
  name: 'Professional Photography',
  price: 150000,
  description: '1-hour session with 20 edited photos',
  requiresTransfer: false,
  isCombo: false,
};

export const ADDON_LUNCH: AddonSeed = {
  name: 'Local Lunch',
  price: 85000,
  description: 'Set menu at a nearby local eatery',
  requiresTransfer: false,
  isCombo: false,
};

export const ADDON_BUFFET: AddonSeed = {
  name: 'Hotel Buffet Lunch Upgrade',
  price: 150000,
  description: 'Upgrade to an international buffet lunch',
  requiresTransfer: true,
  isCombo: true,
};

export const ADDON_HOT_SPRING: AddonSeed = {
  name: 'Natural Hot Spring Entry',
  price: 120000,
  description: 'Relax at a natural hot spring after the activity',
  requiresTransfer: false,
  isCombo: false,
};

export const ADDON_RAFTING_COMBO: AddonSeed = {
  name: 'Ayung River Rafting Combo',
  price: 350000,
  description: 'Add white-water rafting to your package',
  requiresTransfer: true,
  isCombo: true,
};

export const ADDON_TUBING_COMBO: AddonSeed = {
  name: 'Water Tubing Combo',
  price: 300000,
  description: 'Add river tubing to your package',
  requiresTransfer: true,
  isCombo: true,
};

// ============ VENTURE SEEDS (9 MEGA CATEGORIES) ============

export const VENTURES: VentureSeed[] = [
  // ---------- 1. ATV ----------
  {
    slug: 'ubud-atv-jungle-ride',
    title: 'Ubud ATV Jungle Ride through Rice Terraces and Waterfalls',
    hook3Sec: 'Ride a quad bike across Bali jungle trails and rice terraces',
    shortDescription:
      'Guided ATV adventure through the jungles and rice paddies of Ubud with a full safety briefing and local guide.',
    longDescription:
      'Ride a quad bike out of Ubud and into the rice terraces, bamboo forest and river tracks that cars never reach. A certified local guide leads the convoy, briefs you on the controls and adjusts the route to the confidence of the group, with helmet, goggles and rain protection provided. ATV rental, safety gear, insurance and drinking water are included, and hotel pickup is available from Ubud and South Bali. No driving licence is needed, but you must be at least twelve and able to steer over uneven ground. Closed shoes and a change of clothes are essential because the trails are muddy. Expect two and a half hours including briefing, photos and showers.',
    duration: '2.5 hours',
    badge: 'Best Seller',
    highlights: [
      'Quad bike through rice paddies and jungle trails',
      'Certified local guide and safety briefing',
      'Helmet, goggles and rain protection included',
      'Hotel pickup available',
      'Trails through rice paddies, bamboo forest and riverbeds',
    ],
    inclusions: ['ATV rental', 'Safety gear', 'Certified guide', 'Insurance', 'Drinking water'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { durationMinutes: 30, time: '08:00', activity: 'Arrival and safety briefing' },
      { durationMinutes: 75, time: '08:30', activity: 'ATV ride through the jungle trail' },
      { durationMinutes: 15, time: '09:45', activity: 'Rice terrace photo stop' },
      { durationMinutes: 30, time: '10:30', activity: 'Return to meeting point' },
    ],
    essentialInfo: {
      perfectFor: ['First-time riders', 'Couples', 'Family groups'],
      whatToBring: ['Closed shoes', 'Change of clothes', 'Sunscreen'],
      knowBeforeYouGo: ['Minimum age 12', 'Valid driving licence not required', 'Health conditions may limit participation'],
    },
    faqs: [
      {
        question: 'Do I need a driving licence to ride the ATV?',
        answer:
          'No driving licence is required. All participants receive a safety briefing and are guided by a certified instructor throughout the ride.',
      },
      {
        question: 'Is the activity suitable for children?',
        answer: 'Children aged 12 and above can join as passengers. Under 12 is not permitted due to safety regulations.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.ATV,
    subcategory: 'Jungle Trail',
    primaryKeyword: 'Ubud ATV',
    destination: 'Ubud',
    secondaryKeywords: ['quad bike Bali', 'ATV jungle Ubud', 'rice terrace ATV'],
    searchTags: ['atv', 'quad bike', 'ubud', 'offroad', 'rice terrace'],
    difficulty: 'EASY',
    suitableFor: ['First-timers', 'Couples', 'Families'],
    imageUrl: '/images/experiences/atv-cover.webp',
    gallery: ['/images/experiences/atv-cover.webp', '/images/experiences/atv-cover.webp', '/images/experiences/atv-detail.webp', '/images/experiences/atv-detail.webp'],
    rating: 4.8,
    locationKey: 'ubud',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Ride the ATV yourself and meet directly at the trail head',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 550000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 450000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 420000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 380000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: ['2026-12-25'],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH, ADDON_HOT_SPRING],
      },
      {
        title: 'Private Transfer',
        shortDescription: 'Hotel pickup and drop-off included, meet at your hotel',
        badge: 'Most Popular',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 750000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 650000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 620000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 580000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: ['2026-12-25'],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH, ADDON_HOT_SPRING, ADDON_RAFTING_COMBO, ADDON_TUBING_COMBO, ADDON_BUFFET],
      },
    ],
  },

  // ---------- 2. RAFTING ----------
  {
    slug: 'ayung-river-white-water-rafting',
    title: 'Ayung Rafting White Water Adventure with Hotel Pickup',
    hook3Sec: 'Paddle the grade 2-3 rapids of the Ayung River with a safety crew',
    shortDescription:
      'A guided white-water rafting trip along the Ayung River with helmets, life jackets, a safety kayak escort and an optional lunch stop.',
    longDescription:
      'Raft nine kilometres of the Ayung River through a jungle canyon where waterfalls drop straight into the water. After a safety briefing at the Kedewatan base camp, your certified guide leads you through class II-III rapids, with a coffee plantation stop halfway and a support kayak shadowing the boat. All rafting gear, changing rooms, showers and insurance are ready on site. Come prepared to get wet: swimwear, strapped sandals and a dry bag for your phone. Expect about two hours on the water, with paddling that suits first-timers and groups. Pickup runs from Ubud and South Bali, and we confirm your window the day before.',
    duration: '3 hours',
    badge: 'Adventure',
    highlights: [
      'Class 2-3 rapids with an experienced safety crew',
      'Full safety equipment and certified guides',
      'Natural river scenery and coffee plantation stops',
      'Shower and changing facilities on site',
      'Two hours on the water with a coffee plantation break',
    ],
    inclusions: ['Rafting equipment', 'Certified guide', 'Safety kayak', 'Insurance', 'Changing room'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { durationMinutes: 20, time: '08:30', activity: 'Registration and equipment fitting' },
      { durationMinutes: 20, time: '09:00', activity: 'Safety briefing and river entry' },
      { durationMinutes: 25, time: '10:00', activity: 'Coffee plantation break' },
      { durationMinutes: 115, time: '11:00', activity: 'Rampage rapid and finish' },
    ],
    essentialInfo: {
      perfectFor: ['Groups', 'Team building', 'Active travellers'],
      whatToBring: ['Swimwear', 'Sandals', 'Change of clothes', 'Dry bag'],
      knowBeforeYouGo: ['Minimum age 8', 'Maximum weight 90 kg per person', 'Not recommended for guests with heart conditions'],
    },
    faqs: [
      {
        question: 'Is the rafting suitable for beginners?',
        answer:
          'Yes. The route is graded 2-3 which is beginner friendly. A safety kayak and certified guides are on the water at all times.',
      },
      {
        question: 'What should I bring with me?',
        answer:
          'Bring swimwear, sandals, a change of clothes and a dry bag for your phone. We provide helmets, life jackets and all paddling equipment.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.RAFTING,
    subcategory: 'River White Water',
    primaryKeyword: 'Ayung Rafting',
    destination: 'Ayung',
    secondaryKeywords: ['white water rafting Bali', 'rafting Ubud', 'Ayung river adventure'],
    searchTags: ['rafting', 'ayung', 'white water', 'river', 'kayaking'],
    difficulty: 'MODERATE',
    suitableFor: ['Groups', 'Team building', 'Active travellers'],
    imageUrl: '/images/experiences/rafting-cover.webp',
    gallery: ['/images/experiences/rafting-cover.webp', '/images/experiences/rafting-cover.webp', '/images/experiences/rafting-detail.webp', '/images/experiences/rafting-detail.webp'],
    rating: 4.7,
    locationKey: 'ubud',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Come to the meeting point at the river gate and join the group departure',
        badge: null,
        transportBadge: '📍 Meeting Point',
        imageUrl: '/images/experiences/rafting-cover.webp',
        duration: '3 hours',
        fulfillmentMode: 'SELF_DRIVE',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 450000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 400000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 375000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 350000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
        sortOrder: 1,
      },
      {
        title: 'Ubud: Shared Pickup',
        shortDescription: 'Shared hotel shuttle in the Ubud & Gianyar area, no extra pickup fee',
        badge: null,
        transportBadge: '🚐 Shared Transfer',
        imageUrl: '/images/experiences/rafting-cover.webp',
        duration: '3 hours',
        fulfillmentMode: 'SHARED_TRANSFER',
        pickupZoneAreaType: 'ZONE_1',
        operationNotes: 'Shared shuttle departs from Ubud & Gianyar hotels at a fixed time',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 450000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 400000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 375000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 350000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
        sortOrder: 2,
      },
      {
        title: 'South Bali: Shared Pickup',
        shortDescription: 'Shared hotel shuttle from Kuta, Seminyak, Canggu or Sanur',
        badge: null,
        transportBadge: '🚐 Shared Transfer',
        imageUrl: '/images/experiences/rafting-detail.webp',
        duration: '3 hours',
        fulfillmentMode: 'SHARED_TRANSFER',
        pickupZoneAreaType: 'ZONE_2',
        operationNotes: 'South Bali pickup adds Rp 224.000 per guest, charged once at checkout',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 450000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 400000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 375000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 350000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
        sortOrder: 3,
      },
      {
        title: 'Ubud: Private Transfer',
        shortDescription: 'Private car and driver for your group, door to door in the Ubud area',
        badge: 'Most Popular',
        transportBadge: '🚗 Private Transfer',
        imageUrl: '/images/experiences/rafting-detail.webp',
        duration: '3 hours',
        fulfillmentMode: 'PRIVATE_TRANSFER',
        pickupZoneAreaType: 'ZONE_1',
        operationNotes: 'Private vehicle class is selected at checkout',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 650000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 600000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 575000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 550000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH, ADDON_BUFFET],
        sortOrder: 4,
      },
      {
        title: 'South Bali: Private Transfer',
        shortDescription: 'Private car and driver from Kuta, Seminyak, Canggu or Sanur',
        badge: null,
        transportBadge: '🚗 Private Transfer',
        imageUrl: '/images/experiences/rafting-cover.webp',
        duration: '3 hours',
        fulfillmentMode: 'PRIVATE_TRANSFER',
        pickupZoneAreaType: 'ZONE_2',
        operationNotes: 'South Bali pickup adds Rp 224.000 per vehicle, charged once at checkout',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 650000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 600000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 575000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 550000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH, ADDON_BUFFET],
        sortOrder: 5,
      },
    ],
  },

  // ---------- 3. TUBING ----------
  {
    slug: 'ubud-river-tubing-adventure',
    title: 'Ubud Tubing: Hidden Canyon Adventure with Lunch',
    hook3Sec: 'Float down the Kelan River on a tube through the green valley',
    shortDescription:
      'Relaxing river tubing on the Kelan River with two gentle sections, a safety kayak escort and a complimentary lunch.',
    longDescription:
      'Float the Kelan River on a tube through two gentle sections of green valley, with a safety kayak escort and lifeguards at every entry and exit. It is the easiest way to get on the water in Ubud: no paddling experience is needed and guides brief you before each section. Tube, paddle, safety escort, lunch, drinking water and insurance are included, with showers and changing rooms on site. Minimum age is six and the maximum weight is one hundred kilograms; water levels change with the season, so we confirm the route the day before. Bring swimwear, a towel, sunscreen and a waterproof pouch for your phone, and expect three relaxed hours including lunch.',
    duration: '3 hours',
    badge: 'Family Friendly',
    highlights: [
      'Two scenic tube sections along the Kelan River',
      'Safety kayak escort on every run',
      'Lifeguards stationed at entry and exit points',
      'Complimentary lunch after the run',
      'No paddling experience needed — guides brief every section',
    ],
    inclusions: ['Tube and paddle', 'Safety kayak escort', 'Lifeguard support', 'Lunch', 'Insurance', 'Drinking water'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { time: '08:00', activity: 'Registration and equipment fitting' },
      { durationMinutes: 60, time: '08:30', activity: 'Tubing entry and first section' },
      { durationMinutes: 45, time: '09:30', activity: 'Second section and refreshment stop' },
      { durationMinutes: 55, time: '10:15', activity: 'Return to the meeting point' },
    ],
    essentialInfo: {
      perfectFor: ['Families', 'Children from age 6', 'Relaxed groups'],
      whatToBring: ['Swimwear', 'Towel', 'Sunscreen', 'Waterproof phone pouch'],
      knowBeforeYouGo: ['Minimum age 6', 'Maximum weight 100 kg per person', 'Water levels vary with the season'],
    },
    faqs: [
      {
        question: 'Is water tubing safe for children?',
        answer:
          'Yes. The route is calm with no rapids, and lifeguards are stationed along the river. Children aged 6 and above can join.',
      },
      {
        question: 'What happens if it rains?',
        answer:
          'Light rain does not stop the activity as the valley is sheltered. Your guide will advise if conditions are unsafe.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.TUBING,
    subcategory: 'River Tube',
    primaryKeyword: 'Ubud Tubing',
    destination: 'Ubud',
    secondaryKeywords: ['water tubing Bali', 'river tubing Ubud', 'Kelan tube adventure'],
    searchTags: ['tubing', 'kelan', 'river', 'float', 'family'],
    difficulty: 'EASY',
    suitableFor: ['Families', 'Children', 'Relaxed groups'],
    imageUrl: '/images/experiences/tubing-cover.webp',
    gallery: ['/images/experiences/tubing-cover.webp', '/images/experiences/tubing-cover.webp', '/images/experiences/tubing-detail.webp', '/images/experiences/tubing-detail.webp'],
    rating: 4.6,
    locationKey: 'ubud',
    variants: [
      {
        title: 'River Tubing with Meeting Point',
        shortDescription: 'Gear, guide and lunch included. Make your own way to the river gate.',
        badge: null,
        transportBadge: '📍 Meeting Point',
        imageUrl: '/images/experiences/tubing-cover.webp',
        duration: '3 hrs',
        fulfillmentMode: 'SELF_DRIVE',
        promoPriceIdr: 300000,
        operationNotes: 'Meet at the Kelan river gate 15 minutes before departure',
        inclusions: ['Tube, paddle and life jacket', 'Certified river guide', 'Lunch after the run', 'Activity insurance'],
        exclusions: ['Hotel transfer', 'Personal expenses', 'Photos (available as add-on)'],
        sortOrder: 1,
        slots: toSlots(TUBING_SLOTS.THREE_HOURS),
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 450000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 400000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 380000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 350000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY],
      },
      {
        title: 'River Tubing with Shared Transfer',
        shortDescription: 'Hotel shuttle pick-up and drop-off shared with other guests.',
        badge: null,
        transportBadge: '🚐 Shared Transfer',
        imageUrl: '/images/experiences/tubing-cover.webp',
        duration: '4 hrs',
        fulfillmentMode: 'SHARED_TRANSFER',
        promoPriceIdr: 440000,
        operationNotes: 'Shuttle fee is charged per guest; departure times are fixed',
        inclusions: ['Tube, paddle and life jacket', 'Certified river guide', 'Lunch', 'Shared hotel shuttle', 'Activity insurance'],
        exclusions: ['Personal expenses', 'Photos (available as add-on)'],
        sortOrder: 2,
        slots: toSlots(TUBING_SLOTS.FOUR_HOURS),
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 650000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 600000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 580000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 550000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY],
      },
      {
        title: 'River Tubing with Private Transfer',
        shortDescription: 'Private car and driver for your group, door to door.',
        badge: 'Most Popular',
        transportBadge: '🚗 Private Transfer',
        imageUrl: '/images/experiences/tubing-detail.webp',
        duration: '4 hrs',
        fulfillmentMode: 'PRIVATE_TRANSFER',
        promoPriceIdr: 600000,
        operationNotes: 'Private vehicle class is selected at checkout',
        inclusions: ['Tube, paddle and life jacket', 'Certified river guide', 'Lunch', 'Private car & driver', 'Activity insurance'],
        exclusions: ['Personal expenses', 'Entrance fees'],
        minimumSpendIdr: 1200000,
        sortOrder: 3,
        slots: toSlots(TUBING_SLOTS.FOUR_HOURS),
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 850000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 800000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 780000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 750000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_BUFFET],
      },
      {
        title: 'River Tubing with Ubud Highlights Tour',
        shortDescription: 'Tubing, lunch, plus temple and rice terrace visits in one day.',
        badge: null,
        transportBadge: '🏛️ Ubud Highlights',
        imageUrl: '/images/experiences/tubing-cover.webp',
        duration: '6 hrs',
        fulfillmentMode: 'SELF_DRIVE',
        promoPriceIdr: null,
        operationNotes: 'Full-day bundle; the coupon applies because this package has no promo price',
        inclusions: ['Tubing with guide and gear', 'Lunch', 'Temple visit', 'Rice terrace visit', 'Activity insurance'],
        exclusions: ['Personal expenses', 'Temple donation'],
        sortOrder: 4,
        slots: toSlots(TUBING_SLOTS.SIX_HOURS),
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 950000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 900000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 880000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 850000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY],
      },
    ],
  },

  // ---------- 4. CYCLING ----------
  {
    slug: 'kintamani-ubud-downhill-cycling',
    title: 'Ubud Cycling Downhill Tour through Villages to the Coast',
    hook3Sec: 'Cycle downhill from the hills to the Indian Ocean coastline',
    shortDescription:
      'A guided downhill cycle from the Bali hills through villages and rice fields to the southern coastline, with a beachside refreshment stop.',
    longDescription:
      'Coast downhill from the Kintamani hills towards the Bali coast on quiet lanes, passing temples, villages and rice fields along a route of roughly twenty-five kilometres. A certified guide leads at a relaxed pace, stops for photos and explanations, and ends with a beachside refreshment. Mountain bike, helmet, gloves, water, refreshments and insurance are included. You need moderate fitness and comfort on two wheels rather than technical skill, and the minimum age is twelve. Wear sport shoes and light clothing, bring sunscreen and a water bottle, and expect four hours including transfers, stops and the final swim. Pickup from Ubud and South Bali is arranged at booking.',
    duration: '4 hours',
    badge: 'Scenic Route',
    highlights: [
      'Guided downhill route from hills to the coast',
      'Temple and village visit along the way',
      'Beachside refreshment stop included',
      'Mountain bike, helmet and gloves provided',
      'Quiet lanes through temples, villages and rice fields',
    ],
    inclusions: ['Mountain bike', 'Helmet and gloves', 'Certified guide', 'Water and refreshments', 'Insurance'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { durationMinutes: 60, time: '07:00', activity: 'Hotel pickup and bike fitting' },
      { durationMinutes: 90, time: '08:00', activity: 'Cycle through the hillside villages' },
      { durationMinutes: 45, time: '09:30', activity: 'Temple visit and coffee break' },
      { durationMinutes: 45, time: '11:00', activity: 'Reach the beach and finish' },
    ],
    essentialInfo: {
      perfectFor: ['Active travellers', 'Groups', 'Couples'],
      whatToBring: ['Sport shoes', 'Light clothing', 'Sunscreen', 'Water bottle'],
      knowBeforeYouGo: ['Minimum age 12', 'Route length approximately 25 km', 'Moderate fitness required'],
    },
    faqs: [
      {
        question: 'How difficult is the cycling route?',
        answer:
          'The route is mostly downhill or flat, so it suits anyone with moderate fitness. The total distance is around 25 kilometres.',
      },
      {
        question: 'Is the bike suitable for my height?',
        answer:
          'Our guides fit the bike to your height before departure and can swap to another frame if needed.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.CYCLING,
    subcategory: 'Downhill Coastal',
    primaryKeyword: 'Ubud Cycling',
    destination: 'Ubud',
    secondaryKeywords: ['downhill cycling Bali', 'bike tour Ubud', 'coastal cycling'],
    searchTags: ['cycling', 'bike', 'downhill', 'coast', 'village'],
    difficulty: 'MODERATE',
    suitableFor: ['Active travellers', 'Groups', 'Couples'],
    imageUrl: '/images/experiences/cycling-cover.webp',
    gallery: ['/images/experiences/cycling-cover.webp', '/images/experiences/cycling-cover.webp', '/images/experiences/cycling-detail.webp', '/images/experiences/cycling-detail.webp'],
    rating: 4.7,
    locationKey: 'jatiluwih',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Meet at the hill start point and cycle independently with a guide',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 500000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 450000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 420000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 390000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
      },
      {
        title: 'Private Transfer',
        shortDescription: 'Hotel pickup, bike fitting support and drop-off at the beach',
        badge: 'Most Popular',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 700000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 650000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 620000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 590000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH, ADDON_BUFFET],
      },
    ],
  },

  // ---------- 5. TREKKING ----------
  {
    slug: 'mount-batur-sunrise-trekking',
    title: 'Mount Batur Trekking Sunrise Adventure with Breakfast',
    hook3Sec: 'Climb to a volcanic summit for a sunrise above the clouds',
    shortDescription:
      'A guided pre-dawn trek to the summit of Mount Batur with a volcanic-steam breakfast and a natural hot spring soak to finish.',
    longDescription:
      'You start before dawn with a headlamp and a certified mountain guide, climbing roughly two hours to the rim of Mount Batur. At the summit, sunrise breaks above a sea of cloud with Lake Batur below, followed by eggs steamed in volcanic vents. The descent ends at a natural hot spring where you soak before lunch. Headlamps, trekking poles and warm layers are provided, and breakfast, lunch, hot spring entry and insurance are included. This is a real hike on loose volcanic ground, so bring a warm jacket, long trousers and comfortable shoes, and be honest about your fitness. Pickup starts around 02:00 from Ubud and South Bali.',
    duration: '6 hours',
    badge: 'Epic Views',
    highlights: [
      'Summit sunrise above the clouds and Lake Batur',
      'Volcanic steam breakfast cooked on the lava fields',
      'Natural hot spring soak to finish the trek',
      'Headlamp, trekking poles and warm layers provided',
      'Certified mountain guide with a small group ratio',
    ],
    inclusions: ['Certified mountain guide', 'Breakfast and lunch', 'Hot spring entry', 'Trekking equipment', 'Insurance'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { durationMinutes: 40, time: '02:00', activity: 'Hotel pickup for the climb start' },
      { durationMinutes: 90, time: '03:30', activity: 'Trek through the lava field trail' },
      { durationMinutes: 45, time: '06:15', activity: 'Summit sunrise and photography' },
      { durationMinutes: 45, time: '07:30', activity: 'Volcanic steam breakfast' },
      { durationMinutes: 140, time: '09:00', activity: 'Hot spring soak and return' },
    ],
    essentialInfo: {
      perfectFor: ['Hikers', 'Sunrise lovers', 'Active travellers'],
      whatToBring: ['Warm jacket', 'Long trousers', 'Flashlight', 'Gloves'],
      knowBeforeYouGo: ['Minimum age 10', 'Approximately 2 hours of uphill trekking', 'Fitness level required'],
    },
    faqs: [
      {
        question: 'What time do we start and finish?',
        answer:
          'Pickup is around 2:00 AM so you reach the summit before first light. We return to your hotel around 10:00 AM.',
      },
      {
        question: 'Is the summit trek suitable for beginners?',
        answer:
          'The trail is about 2 km uphill. It suits guests in reasonable shape who can walk steep terrain for two hours.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.TREKKING,
    subcategory: 'Volcano Summit',
    primaryKeyword: 'Mount Batur',
    destination: 'Mount Batur',
    secondaryKeywords: ['Batur sunrise hike', 'Bali volcano trek', 'Batur summit tour'],
    searchTags: ['trekking', 'batur', 'sunrise', 'volcano', 'hiking'],
    difficulty: 'CHALLENGING',
    suitableFor: ['Hikers', 'Sunrise lovers', 'Active travellers'],
    imageUrl: '/images/experiences/trekking-cover.webp',
    gallery: ['/images/experiences/trekking-cover.webp', '/images/experiences/trekking-cover.webp', '/images/experiences/trekking-detail.webp', '/images/experiences/trekking-detail.webp'],
    rating: 4.9,
    locationKey: 'kintamani',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Drive to the trail head yourself and join the guided ascent',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 800000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 650000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 600000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 550000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: ['2026-12-31'],
        addons: [ADDON_PHOTOGRAPHY, ADDON_HOT_SPRING],
      },
      {
        title: 'Private Transfer',
        shortDescription: 'Early morning hotel pickup and return transfer included',
        badge: 'Most Popular',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 950000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 800000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 750000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 700000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: ['2026-12-31'],
        addons: [ADDON_PHOTOGRAPHY, ADDON_HOT_SPRING, ADDON_BUFFET],
      },
    ],
  },

  // ---------- 6. WATER SPORTS ----------
  {
    slug: 'nusa-dua-water-sports-package',
    title: 'Nusa Dua Water Sports Adventure with Hotel Pickup',
    hook3Sec: 'Waterski, banana boat and jet ski on a blue volcanic lagoon',
    shortDescription:
      'A full water sports session on the Blue Lagoon with waterskiing, banana boat rides and a jet ski experience for groups.',
    longDescription:
      'Spend a morning on the water at Nusa Dua with three activities back to back: waterskiing, a banana boat run and a jet ski session, all supervised by licensed instructors. The crew fits your life jacket, walks you through a short safety brief and rotates the group so everyone gets a turn without long waits. Equipment, safety gear, soft drinks, fresh fruit, showers and changing rooms are included. You should be comfortable in the water and meet the minimum age for jet ski, with a maximum weight per guest. Bring swimwear, a towel, sunscreen and sandals, and leave valuables in the locker. Sessions run in the morning when the sea is calmest.',
    duration: '3 hours',
    badge: 'Group Fun',
    highlights: [
      'Waterski, banana boat and jet ski rotations',
      'Safety brief and life jacket fitting included',
      'Shower and changing facilities on site',
      'Soft drinks and fresh fruit included',
      'Morning session when the sea is calmest',
    ],
    inclusions: ['Waterski equipment', 'Banana boat ride', 'Jet ski session', 'Safety equipment', 'Drinks'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { time: '09:00', activity: 'Arrival and safety briefing' },
      { durationMinutes: 75, time: '09:30', activity: 'Waterski and banana boat rotations' },
      { durationMinutes: 45, time: '10:45', activity: 'Jet ski session' },
      { durationMinutes: 30, time: '11:30', activity: 'Shower, refreshments and finish' },
    ],
    essentialInfo: {
      perfectFor: ['Groups', 'Team building', 'Active travellers'],
      whatToBring: ['Swimwear', 'Towel', 'Sunscreen', 'Sandals'],
      knowBeforeYouGo: ['Minimum age 12 for jet ski', 'Maximum weight 90 kg per person', 'Swim ability required'],
    },
    faqs: [
      {
        question: 'How long do we spend on each activity?',
        answer:
          'You rotate through waterski, banana boat and jet ski. Most guests spend about 20 minutes on each activity.',
      },
      {
        question: 'Do I need any experience?',
        answer:
          'No experience is needed. Our instructors demonstrate every activity and ride with you on your first turn.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.WATER_SPORTS,
    subcategory: 'Lagoon Session',
    primaryKeyword: 'Nusa Dua Water Sports',
    destination: 'Nusa Dua',
    secondaryKeywords: ['waterski Bali', 'banana boat Ubud', 'jet ski Blue Lagoon'],
    searchTags: ['water sports', 'waterski', 'banana boat', 'jet ski', 'lagoon'],
    difficulty: 'EASY',
    suitableFor: ['Groups', 'Team building', 'Active travellers'],
    imageUrl: '/images/experiences/water-sports-cover.webp',
    gallery: ['/images/experiences/water-sports-cover.webp', '/images/experiences/water-sports-cover.webp', '/images/experiences/water-sports-detail.webp', '/images/experiences/water-sports-detail.webp'],
    rating: 4.5,
    locationKey: 'blue-lagoon',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Arrive at the lagoon and meet the water sports team',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 600000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 550000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 520000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 480000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
      },
      {
        title: 'Private Transfer',
        shortDescription: 'Hotel pickup and drop-off included',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 800000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 750000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 720000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 680000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH, ADDON_BUFFET],
      },
    ],
  },

  // ---------- 7. SNORKELING ----------
  {
    slug: 'nusa-penida-snorkeling',
    title: 'Nusa Penida Snorkeling with Manta Rays and Lunch',
    hook3Sec: 'Snorkel three crystal bays and swim with manta rays',
    shortDescription:
      'A full day boat trip to Nusa Penida covering three snorkeling sites, with manta ray encounters, a beach break and a set lunch.',
    longDescription:
      'Cross to Nusa Penida by speedboat and snorkel three sites in one day, from the manta cleaning station to the clear water of Crystal Bay and Angel Billabong. The crew handles fins, masks and life jackets, briefs you before every entry and keeps the group small enough to follow the reef safely. A set lunch and drinking water are served on board, with insurance included. This trip suits confident swimmers, because the crossing can be bumpy and currents vary, so bring a towel, sunscreen, swimwear and a change of clothes. Minimum age is six. We confirm the meeting point and the weather call the evening before, and reroute to calmer sites when needed.',
    duration: '8 hours',
    badge: 'Marine Life',
    highlights: [
      'Three snorkeling sites around Nusa Penida',
      'Manta ray cleaning station visit',
      'Crystal Bay and Angel Billabong snorkel stops',
      'Boat lunch and drinking water included',
      'Small groups with a briefing before every entry',
    ],
    inclusions: ['Speedboat transfer', 'Snorkeling equipment', 'Set lunch on board', 'Insurance', 'Drinking water'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { durationMinutes: 60, time: '07:30', activity: 'Pickup and transfer to Sanur harbour' },
      { durationMinutes: 60, time: '08:30', activity: 'Snorkel at Manta Point' },
      { durationMinutes: 60, time: '10:00', activity: 'Snorkel at Crystal Bay' },
      { durationMinutes: 60, time: '12:00', activity: 'Lunch on the boat' },
      { durationMinutes: 60, time: '13:30', activity: 'Snorkel at Angel Billabong' },
      { durationMinutes: 180, time: '15:00', activity: 'Return to Sanur' },
    ],
    essentialInfo: {
      perfectFor: ['Families', 'Snorkelling beginners', 'Marine life lovers'],
      whatToBring: ['Towel', 'Sunscreen', 'Swimwear', 'Change of clothes'],
      knowBeforeYouGo: ['Minimum age 6', 'Must be able to swim', 'Boat ride may be bumpy in rough seas'],
    },
    faqs: [
      {
        question: 'Can we see manta rays?',
        answer:
          'Manta sightings are common at Manta Point but never guaranteed, as they are wild animals. Your guide will find them if conditions allow.',
      },
      {
        question: 'Is the boat ride safe?',
        answer:
          'The speedboat has life jackets for every guest and a trained skipper. Life jackets are worn for the entire journey.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.SNORKELING,
    subcategory: 'Island Boat Trip',
    primaryKeyword: 'Nusa Penida Snorkeling',
    destination: 'Nusa Penida',
    secondaryKeywords: ['Manta Point snorkeling', 'Nusa Penida boat trip', 'Crystal Bay snorkel'],
    searchTags: ['snorkeling', 'nusa penida', 'manta ray', 'boat trip', 'crystal bay'],
    difficulty: 'EASY',
    suitableFor: ['Families', 'Beginners', 'Marine life lovers'],
    imageUrl: '/images/experiences/snorkeling-cover.webp',
    gallery: ['/images/experiences/snorkeling-cover.webp', '/images/experiences/snorkeling-cover.webp', '/images/experiences/snorkeling-detail.webp', '/images/experiences/snorkeling-detail.webp'],
    rating: 4.7,
    locationKey: 'nusa-penida',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Meet at Sanur harbour and board the boat there',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 1050000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 850000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 780000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 720000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
      },
      {
        title: 'Private Transfer',
        shortDescription: 'Hotel pickup and return transfer included',
        badge: 'Most Popular',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 1200000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 1000000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 930000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 870000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH, ADDON_BUFFET],
      },
    ],
  },

  // ---------- 8. EXTREME ----------
  {
    slug: 'bali-waterfall-canyoning-adventure',
    title: 'Sayan Canyoning Adventure with Abseil and Cliff Jumping',
    hook3Sec: 'Abseil, jump and swim through a hidden jungle canyon',
    shortDescription:
      'A guided canyoning descent with cliff jumps, natural water slides and swimming through a narrow jungle gorge.',
    longDescription:
      'Descend a waterfall canyon on foot, rope and gravity: natural rock slides, jumps up to ten metres and a guided abseil beside the falls. Certified canyoning guides rig every section, check the water level before you enter and carry a dry bag for the group. Safety equipment, insurance, drinking water and changing rooms are included. This is the most demanding adventure we sell: you need strong swimming ability, sports shoes with grip and no heart conditions, and the minimum age is fourteen. Expect four hours in and around cold fresh water, with jumps that can be walked around if you prefer. We confirm conditions the day before and reroute or cancel if the river runs too high.',
    duration: '4 hours',
    badge: 'Adrenaline',
    highlights: [
      'Natural rock jumps from up to 10 metres',
      'Water slides carved into the rock face',
      'Cliff abseil with a trained guide',
      'Safety equipment and dry bag provided',
      'Jumps that can be walked around if you prefer',
    ],
    inclusions: ['Certified canyoning guide', 'Safety equipment and dry bag', 'Insurance', 'Drinking water', 'Changing room'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { durationMinutes: 45, time: '08:00', activity: 'Pickup and canyon walk-in' },
      { durationMinutes: 60, time: '09:00', activity: 'Abseil practice and first jump' },
      { durationMinutes: 75, time: '10:00', activity: 'Water slide and gorge swim' },
      { durationMinutes: 60, time: '11:30', activity: 'Climb out and return transfer' },
    ],
    essentialInfo: {
      perfectFor: ['Adrenaline seekers', 'Experienced swimmers', 'Active groups'],
      whatToBring: ['Swimwear', 'Sports shoes with grip', 'Towel', 'Change of clothes'],
      knowBeforeYouGo: ['Minimum age 14', 'Strong swimming ability required', 'Not suitable for guests with heart conditions'],
    },
    faqs: [
      {
        question: 'Do I need to be an experienced swimmer?',
        answer:
          'Yes. The route includes a natural water slide and a deep gorge swim, so you must be a confident swimmer.',
      },
      {
        question: 'How high are the jumps?',
        answer:
          'Jumps range from 2 to 10 metres. Your guide will explain every jump and let you choose your height.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.EXTREME,
    subcategory: 'Canyoning',
    primaryKeyword: 'Sayan Canyoning',
    destination: 'Sayan',
    secondaryKeywords: ['Sayan canyoning', 'canyon jumping Bali', 'cliff jumping Ubud'],
    searchTags: ['extreme', 'canyoning', 'jumping', 'abseil', 'gorge'],
    difficulty: 'CHALLENGING',
    suitableFor: ['Adrenaline seekers', 'Strong swimmers', 'Active groups'],
    imageUrl: '/images/experiences/canyoning-cover.webp',
    gallery: ['/images/experiences/canyoning-cover.webp', '/images/experiences/canyoning-cover.webp', '/images/experiences/canyoning-detail.webp', '/images/experiences/canyoning-detail.webp'],
    rating: 4.8,
    locationKey: 'sayan',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Meet at the canyon entrance and gear up on site',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 750000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 680000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 640000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 8, pricePerPax: 600000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
      },
      {
        title: 'Private Transfer',
        shortDescription: 'Hotel pickup, gear fitting and return transfer included',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 950000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 880000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 840000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 8, pricePerPax: 800000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: [],
        addons: [ADDON_PHOTOGRAPHY, ADDON_LUNCH],
      },
    ],
  },

  // ---------- 9. COMBO ----------
  {
    slug: 'ubud-atv-ayung-rafting-combo',
    title: 'Ubud ATV and Ayung Rafting Adventure Full Day Combo',
    hook3Sec: 'ATV, rafting and lunch in a single Bali adventure day',
    shortDescription:
      'The best of Ubud in one day: a jungle ATV ride, an Ayung River rafting session and a traditional Balinese lunch, all with transfers included.',
    longDescription:
      'Fit two adventures into one day: a jungle ATV ride through rice paddies and river tracks in the morning, then rafting on the Ayung after a traditional Balinese lunch in a local compound. Guides brief both activities separately and stay with your group throughout, and all equipment, safety gear and insurance are included. Hotel pickup and drop-off run from Ubud and South Bali, so you only need to plan one day. Bring closed shoes for the quad, swimwear for the river and a full change of clothes; minimum ages are twelve for the ATV and eight for rafting. Expect eight hours door to door, with the pace set by your group.',
    duration: '8 hours',
    badge: 'Best Value',
    highlights: [
      'Jungle ATV ride combined with river rafting',
      'Traditional Balinese lunch in a local compound',
      'Hotel pickup and drop-off throughout the day',
      'All equipment, guides and insurance included',
      'One pickup covers both activities in a single day',
    ],
    inclusions: ['ATV rental and rafting', 'Certified guides', 'Lunch', 'All safety equipment', 'Insurance'],
    exclusions: ['Personal expenses', 'Optional add-on services'],
    itinerary: [
      { durationMinutes: 60, time: '07:30', activity: 'Hotel pickup and ATV safety briefing' },
      { durationMinutes: 90, time: '08:00', activity: 'Jungle ATV ride' },
      { durationMinutes: 120, time: '10:30', activity: 'Ayung River rafting session' },
      { durationMinutes: 60, time: '12:30', activity: 'Traditional Balinese lunch' },
      { durationMinutes: 60, time: '14:00', activity: 'Return hotel transfer' },
    ],
    essentialInfo: {
      perfectFor: ['Families', 'Groups', 'First-time visitors'],
      whatToBring: ['Closed shoes for ATV', 'Swimwear for rafting', 'Change of clothes', 'Towel'],
      knowBeforeYouGo: ['Minimum age 12 for ATV', 'Minimum age 8 for rafting', 'Full day of activity'],
    },
    faqs: [
      {
        question: 'Is this suitable for a family with teenagers?',
        answer:
          'Yes. The combo is our most popular family package for guests aged 12 and above. A short break is scheduled between activities.',
      },
      {
        question: 'Can I leave one activity out?',
        answer:
          'Yes. The booking desk can adjust the package before payment if you prefer to skip either the ATV or the rafting session.',
      },
    ],
    languages: ['en', 'id'],
    category: TAXONOMY.COMBO,
    subcategory: 'Half & Full Day Package',
    primaryKeyword: 'Ubud ATV',
    destination: 'Ubud',
    secondaryKeywords: ['Ubud combo tour', 'ATV rafting combo', 'Bali activity package'],
    searchTags: ['combo', 'package', 'atv', 'rafting', 'full day'],
    difficulty: 'MODERATE',
    suitableFor: ['Families', 'Groups', 'First-time visitors'],
    imageUrl: '/images/experiences/combo-cover.webp',
    gallery: ['/images/experiences/combo-cover.webp', '/images/experiences/combo-cover.webp', '/images/experiences/combo-detail.webp', '/images/experiences/combo-detail.webp'],
    rating: 4.9,
    locationKey: 'ubud',
    variants: [
      {
        title: 'Self Drive',
        shortDescription: 'Meet at the ATV trail head, transfers between activities included',
        badge: null,
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 1250000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 1150000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 1100000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 1050000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: ['2026-12-25'],
        addons: [ADDON_PHOTOGRAPHY, ADDON_HOT_SPRING],
      },
      {
        title: 'Private Transfer',
        shortDescription: 'Full hotel pickup and drop-off for the entire day',
        badge: 'Best Value',
        priceTiers: [
          { minPax: 1, maxPax: 1, pricePerPax: 1450000, pricingModel: 'AGE_TIERED' },
          { minPax: 2, maxPax: 2, pricePerPax: 1350000, pricingModel: 'AGE_TIERED' },
          { minPax: 3, maxPax: 4, pricePerPax: 1300000, pricingModel: 'AGE_TIERED' },
          { minPax: 5, maxPax: 10, pricePerPax: 1250000, pricingModel: 'AGE_TIERED' },
        ],
        blackoutDates: ['2026-12-25'],
        addons: [ADDON_PHOTOGRAPHY, ADDON_HOT_SPRING, ADDON_BUFFET],
      },
    ],
  },
];
