/**
 * Seed script for V1.1 Pillar 2 (Experiences & Transport) and Pillar 3
 * (In-Villa Hospitality & Wellness) products.
 *
 * Idempotent: checks for existing records before creating.
 * Run:  node scripts/seed-v1-1-products.ts
 */

import { PrismaClient } from '@prisma/client';
import { validateVentureTitle } from '../src/lib/titleValidator';
import { isAllowedCategory } from '../src/lib/taxonomy';

const prisma = new PrismaClient();

const TENANT_DOMAIN = 'baliwild.com';

// ---------------------------------------------------------------------------
// Helper: resolve or create tenant
// ---------------------------------------------------------------------------
async function resolveTenant() {
  let tenant = await prisma.tenant.findUnique({ where: { domain: TENANT_DOMAIN } });
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        domain: TENANT_DOMAIN,
        name: 'BaliWild (PT Natayana Bali Tours)',
        config: {},
      },
    });
  }
  return tenant;
}

// ---------------------------------------------------------------------------
// Helper: resolve or create location
// ---------------------------------------------------------------------------
async function resolveLocation(name: string, region: string, kabupaten: string, kecamatan?: string, desa?: string) {
  let location = await prisma.location.findFirst({
    where: { name, region },
  });
  if (!location) {
    location = await prisma.location.create({
      data: {
        name,
        region,
        kabupaten,
        kecamatan: kecamatan ?? null,
        desa: desa ?? null,
        provinsi: 'Bali',
      },
    });
  }
  return location;
}

// ---------------------------------------------------------------------------
// Helper: create or update venture
// ---------------------------------------------------------------------------
async function upsertVenture(
  tenantId: string,
  locationId: string | null,
  data: {
    slug: string;
    title: string;
    hook3Sec: string;
    shortDescription: string;
    duration: string;
    category: string;
    subcategory?: string;
    highlights: string[];
    inclusions: string[];
    exclusions: string[];
    itinerary: Array<{ time: string; activity: string }>;
    essentialInfo: { perfectFor: string[]; whatToBring: string[]; knowBeforeYouGo: string[] };
    faqs: Array<{ question: string; answer: string }>;
    languages: string[];
    difficulty: 'EASY' | 'MODERATE' | 'CHALLENGING';
    imageUrl: string;
    gallery: string[];
    minAge?: number;
    maxWeightKg?: number;
    safetyBriefing?: string;
    meetingPoint?: string;
    meetingPointMapsUrl?: string;
  }
) {
  const titleCheck = validateVentureTitle({
    title: data.title,
    primaryKeyword: data.title.split(' ')[0],
  });
  if (!titleCheck.valid) {
    throw new Error(`Invalid venture title "${data.title}": ${titleCheck.errors[0] ?? 'title validation failed'}`);
  }

  if (!isAllowedCategory(data.category)) {
    throw new Error(`Invalid category "${data.category}"`);
  }

  let venture = await prisma.venture.findUnique({ where: { slug: data.slug } });
  if (venture) {
    venture = await prisma.venture.update({
      where: { id: venture.id },
      data: {
        title: data.title,
        hook3Sec: data.hook3Sec,
        shortDescription: data.shortDescription,
        duration: data.duration,
        category: data.category,
        subcategory: data.subcategory ?? null,
        highlights: data.highlights,
        inclusions: data.inclusions,
        exclusions: data.exclusions,
        itinerary: data.itinerary,
        essentialInfo: data.essentialInfo,
        faqs: data.faqs,
        languages: data.languages,
        difficulty: data.difficulty,
        imageUrl: data.imageUrl,
        gallery: data.gallery,
        minAge: data.minAge ?? null,
        maxWeightKg: data.maxWeightKg ?? null,
        safetyBriefing: data.safetyBriefing ?? null,
        meetingPoint: data.meetingPoint ?? null,
        meetingPointMapsUrl: data.meetingPointMapsUrl ?? null,
        isAvailable: true,
        locationId: locationId,
        tenantId,
      },
    });
  } else {
    venture = await prisma.venture.create({
      data: {
        slug: data.slug,
        title: data.title,
        hook3Sec: data.hook3Sec,
        shortDescription: data.shortDescription,
        duration: data.duration,
        category: data.category,
        subcategory: data.subcategory ?? null,
        highlights: data.highlights,
        inclusions: data.inclusions,
        exclusions: data.exclusions,
        itinerary: data.itinerary,
        essentialInfo: data.essentialInfo,
        faqs: data.faqs,
        languages: data.languages,
        difficulty: data.difficulty,
        imageUrl: data.imageUrl,
        gallery: data.gallery,
        minAge: data.minAge ?? null,
        maxWeightKg: data.maxWeightKg ?? null,
        safetyBriefing: data.safetyBriefing ?? null,
        meetingPoint: data.meetingPoint ?? null,
        meetingPointMapsUrl: data.meetingPointMapsUrl ?? null,
        locationId,
        tenantId,
      },
    });
  }
  return venture;
}

// ---------------------------------------------------------------------------
// Helper: create or update variant
// ---------------------------------------------------------------------------
async function upsertVariant(
  ventureId: string,
  data: {
    title: string;
    shortDescription: string;
    fulfillmentMode: 'SELF_DRIVE' | 'PRIVATE_TRANSFER' | 'SHARED_TRANSFER';
    pickupZoneId?: string | null;
    transportBadge?: string | null;
    duration?: string | null;
    promoPriceIdr?: number | null;
    minimumSpendIdr?: number | null;
    infantEnabled?: boolean;
    priceTiers: Array<{
      minPax: number;
      maxPax: number;
      pricePerPax: number;
      pricingModel: 'FLAT_PER_GUEST' | 'AGE_TIERED';
      kidsPricePerPax?: number | null;
      youthPricePerPax?: number | null;
    }>;
  }
) {
  let variant = await prisma.variant.findFirst({
    where: { ventureId, title: data.title },
  });

  const variantData = {
    title: data.title,
    shortDescription: data.shortDescription,
    fulfillmentMode: data.fulfillmentMode,
    pickupZoneId: data.pickupZoneId ?? null,
    transportBadge: data.transportBadge ?? null,
    duration: data.duration ?? null,
    promoPriceIdr: data.promoPriceIdr ?? null,
    minimumSpendIdr: data.minimumSpendIdr ?? null,
    infantEnabled: data.infantEnabled ?? false,
    blackoutDates: [],
  };

  if (variant) {
    variant = await prisma.variant.update({
      where: { id: variant.id },
      data: variantData,
    });
    // Replace price tiers
    await prisma.priceTier.deleteMany({ where: { variantId: variant.id } });
  } else {
    variant = await prisma.variant.create({
      data: {
        ...variantData,
        ventureId,
      },
    });
  }

  for (const tier of data.priceTiers) {
    await prisma.priceTier.create({
      data: {
        variantId: variant.id,
        minPax: tier.minPax,
        maxPax: tier.maxPax,
        pricePerPax: tier.pricePerPax,
        pricingModel: tier.pricingModel,
        kidsPricePerPax: tier.kidsPricePerPax ?? null,
        youthPricePerPax: tier.youthPricePerPax ?? null,
      },
    });
  }

  return variant;
}

// ---------------------------------------------------------------------------
// Pillar 2 — Bali Experiences & Private Transport
// ---------------------------------------------------------------------------

async function seedPillar2(tenantId: string) {
  console.log('🔶 Seeding Pillar 2 — Bali Experiences & Transport');

  const ubud = await resolveLocation('Ubud', 'Central', 'Gianyar', 'Tegallalang', 'Tegalalang');
  const gianyar = await resolveLocation('Gianyar', 'Central', 'Gianyar', 'Gianyar', 'Batubulan');
  const seminyak = await resolveLocation('Seminyak', 'South', 'Badung', 'Kuta', 'Seminyak');
  const nusaDua = await resolveLocation('Nusa Dua', 'South', 'Badung', 'Kuta Selatan', 'Nusa Dua');

  // --- Ubud Silver Jewelry Workshop ---
  const silverVenture = await upsertVenture(tenantId, ubud.id, {
    slug: 'ubud-silver-jewelry-workshop',
    title: 'Ubud Silver Jewelry Workshop 5G Silver Included',
    hook3Sec: 'Craft your own silver pendant with Balinese master artisans in the heart of Ubud.',
    shortDescription: 'Hands-on silver jewelry making workshop in Ubud. Up to 5g silver included, excess billed at IDR 75,000/g.',
    duration: '3 hours',
    category: 'Cultural Experiences',
    subcategory: 'Jewelry Workshop',
    highlights: ['5g silver included', 'Master Balinese artisan guidance', 'Take home your creation', 'Soft drinks & local snacks'],
    inclusions: ['Up to 5g silver', 'All tools & equipment', 'Artisan instruction', 'Soft drinks', 'Certificate of completion'],
    exclusions: ['Excess silver (IDR 75,000/g)', 'Personal expenses', 'Transport (book separately)'],
    itinerary: [
      { time: '09:00', activity: 'Welcome & safety briefing at Ubud workshop' },
      { time: '09:30', activity: 'Silver design consultation with master artisan' },
      { time: '10:00', activity: 'Hands-on silver shaping & soldering' },
      { time: '11:30', activity: 'Polishing & finishing your piece' },
      { time: '12:00', activity: 'Certificate presentation & departure' },
    ],
    essentialInfo: {
      perfectFor: ['Couples', 'Families', 'Culture lovers', 'Creative travelers'],
      whatToBring: ['Comfortable clothing', 'Closed-toe shoes', 'Valid ID'],
      knowBeforeYouGo: ['Excess silver beyond 5g charged at IDR 75,000/g', 'Workshop is wheelchair accessible', 'Children under 12 must be accompanied by an adult'],
    },
    faqs: [
      { question: 'Is silver included?', answer: 'Yes, up to 5g of silver is included in the price. Excess is charged at IDR 75,000 per gram.' },
      { question: 'Can children join?', answer: 'Yes, children 6+ are welcome with adult supervision. Minimum age is 6 years.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/ubud-silver-workshop.jpg',
    gallery: [],
    minAge: 6,
    safetyBriefing: 'Workshop involves soldering tools. Closed-toe shoes required. Artisan supervision at all times.',
    meetingPoint: 'Ubud Silver Workshop, Tegallalang, Ubud',
  });

  await upsertVariant(silverVenture.id, {
    title: 'Silver Workshop — SELF_DRIVE',
    shortDescription: 'Make your own silver jewelry at our Ubud workshop. Drive yourself to the venue.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 450000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 400000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 10, pricePerPax: 350000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  await upsertVariant(silverVenture.id, {
    title: 'Silver Workshop — Private Transfer',
    shortDescription: 'Make your own silver jewelry with private door-to-door transport from your hotel.',
    fulfillmentMode: 'PRIVATE_TRANSFER',
    priceTiers: [
      { minPax: 1, maxPax: 2, pricePerPax: 750000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 3, maxPax: 4, pricePerPax: 650000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 6, pricePerPax: 550000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ Ubud Silver Jewelry Workshop (${silverVenture.slug})`);

  // --- Gianyar Night Market Food Tour ---
  const nightMarketVenture = await upsertVenture(tenantId, gianyar.id, {
    slug: 'gianyar-night-market-food-tour',
    title: 'Gianyar Night Market Culinary Tour 8+ Tastings',
    hook3Sec: 'Eat like a local through Gianyar’s vibrant night market with a Balinese food guide.',
    shortDescription: 'Guided culinary tour of Gianyar night market. Sample 8+ local dishes, learn Balinese food culture, and discover hidden gems.',
    duration: '3 hours',
    category: 'Culinary',
    subcategory: 'Night Market Tour',
    highlights: ['8+ local food tastings', 'English-speaking Balinese guide', 'Market navigation tips', 'Vegetarian options available'],
    inclusions: ['All food tastings', 'Expert guide', 'Bottled water', 'Market map'],
    exclusions: ['Personal purchases', 'Transport', 'Gratuities'],
    itinerary: [
      { time: '18:00', activity: 'Meet guide at Gianyar night market entrance' },
      { time: '18:15', activity: 'Market orientation & food safety briefing' },
      { time: '18:30', activity: 'Taste satay lilit, lawar, and babi guling' },
      { time: '19:30', activity: 'Sample desserts & traditional drinks' },
      { time: '20:30', activity: 'Market exploration & souvenir browsing' },
      { time: '21:00', activity: 'Tour concludes at market exit' },
    ],
    essentialInfo: {
      perfectFor: ['Food lovers', 'Couples', 'Solo travelers', 'Groups'],
      whatToBring: ['Comfortable walking shoes', 'Small cash for personal purchases', 'Valid ID'],
      knowBeforeYouGo: ['8+ food tastings included', 'Vegetarian options available with advance notice', 'Market can be crowded — stay with your guide'],
    },
    faqs: [
      { question: 'Is transport included?', answer: 'No, transport is not included. Book our Private Car Charter or arrange your own.' },
      { question: 'Are vegetarian options available?', answer: 'Yes, please inform us at booking so we can arrange vegetarian tastings.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/gianyar-night-market.jpg',
    gallery: [],
    minAge: 6,
    meetingPoint: 'Gianyar Night Market Main Entrance, Gianyar',
  });

  await upsertVariant(nightMarketVenture.id, {
    title: 'Night Market Tour — SELF_DRIVE',
    shortDescription: 'Join our guided food tour at Gianyar night market. Drive yourself to the meeting point.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 350000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 300000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 8, pricePerPax: 275000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  await upsertVariant(nightMarketVenture.id, {
    title: 'Night Market Tour — Shared Transfer',
    shortDescription: 'Guided food tour with shared shuttle transfer from South Bali hotels.',
    fulfillmentMode: 'SHARED_TRANSFER',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 500000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 450000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ Gianyar Night Market Culinary Tour (${nightMarketVenture.slug})`);

  // --- Cultural Village & Melukat Purification ---
  const culturalVillageVenture = await upsertVenture(tenantId, gianyar.id, {
    slug: 'cultural-village-melukat-purification',
    title: 'Cultural Village and Melukat Purification Tour',
    hook3Sec: 'Experience authentic Balinese village life and spiritual melukat water purification in Gianyar.',
    shortDescription: 'Visit a traditional Balinese village compound, join a melukat (holy water purification) ceremony, and learn local customs.',
    duration: '4 hours',
    category: 'Cultural Experiences',
    subcategory: 'Village Tour',
    highlights: ['Traditional village compound tour', 'Melukat purification ceremony', 'Local family interaction', 'Traditional offering making'],
    inclusions: ['Village entry fee', 'Holy water purification', 'Local guide', 'Traditional offering materials'],
    exclusions: ['Personal donations to temple', 'Transport', 'Photography fees at sacred sites'],
    itinerary: [
      { time: '08:00', activity: 'Pickup from hotel (transfer variant) or meet at village' },
      { time: '08:45', activity: 'Traditional village compound walking tour' },
      { time: '09:30', activity: 'Offering (canang sari) making workshop' },
      { time: '10:15', activity: 'Melukat purification at holy spring temple' },
      { time: '11:00', activity: 'Village family interaction & coffee tasting' },
      { time: '12:00', activity: 'Return to hotel' },
    ],
    essentialInfo: {
      perfectFor: ['Culture seekers', 'Spiritual travelers', 'Families', 'Photographers'],
      whatToBring: ['Modest clothing (shoulders & knees covered)', 'Sarong (provided if needed)', 'Towel for purification', 'Valid ID'],
      knowBeforeYouGo: ['Melukat is a sacred ceremony — follow guide instructions', 'Modest dress required at temple', 'Photography restricted in some areas'],
    },
    faqs: [
      { question: 'Is melukat safe for all ages?', answer: 'Yes, participants 6+ can join. Children must be accompanied by an adult during purification.' },
      { question: 'Do I need to bring a sarong?', answer: 'Sarongs are provided at the temple if you do not have one.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/cultural-village-melukat.jpg',
    gallery: [],
    minAge: 6,
    meetingPoint: 'Batubulan Cultural Village, Gianyar',
  });

  await upsertVariant(culturalVillageVenture.id, {
    title: 'Cultural Village — SELF_DRIVE',
    shortDescription: 'Visit Balinese village & join melukat purification. Drive yourself to the venue.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 400000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 350000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 8, pricePerPax: 300000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  await upsertVariant(culturalVillageVenture.id, {
    title: 'Cultural Village — Private Transfer',
    shortDescription: 'Village tour & melukat with private door-to-door transport.',
    fulfillmentMode: 'PRIVATE_TRANSFER',
    priceTiers: [
      { minPax: 1, maxPax: 2, pricePerPax: 700000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 3, maxPax: 4, pricePerPax: 600000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 6, pricePerPax: 500000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ Cultural Village & Melukat Purification (${culturalVillageVenture.slug})`);

  // --- Private Car Charter ---
  const charterVenture = await upsertVenture(tenantId, seminyak.id, {
    slug: 'private-car-charter-bali',
    title: 'Private Car Charter Bali Day Tour with Driver',
    hook3Sec: 'Explore Bali your way with a private car, licensed driver, and flexible day tour itinerary.',
    shortDescription: 'Full-day private car charter with English-speaking driver. Customize your itinerary or let us recommend top sights.',
    duration: '10 hours',
    category: 'Private Transport',
    subcategory: 'Private Car Charter',
    highlights: ['Private car & licensed driver', 'Customizable itinerary', 'Fuel & parking included', 'English-speaking driver'],
    inclusions: ['Private vehicle (MPV or Mini-Bus)', 'Licensed driver (8-10 hours)', 'Fuel & tolls', 'Parking fees'],
    exclusions: ['Entry tickets to attractions', 'Meals & drinks', 'Driver gratuity', 'Overtime beyond 10 hours'],
    itinerary: [
      { time: '08:00', activity: 'Hotel pickup & driver introduction' },
      { time: '08:30', activity: 'First destination (customizable)' },
      { time: '12:00', activity: 'Lunch break (own expense)' },
      { time: '13:00', activity: 'Continue to second destination' },
      { time: '17:00', activity: 'Return to hotel' },
    ],
    essentialInfo: {
      perfectFor: ['Families', 'Groups', 'Senior travelers', 'Custom itinerary seekers'],
      whatToBring: ['Valid ID', 'Camera', 'Cash for entry tickets & meals'],
      knowBeforeYouGo: ['Charter includes 8-10 hours. Overtime charged per hour.', 'Driver speaks English & basic Indonesian.', 'Vehicle type depends on group size (MPV 1-5, Mini-Bus 6-12).'],
    },
    faqs: [
      { question: 'Can I customize the itinerary?', answer: 'Yes, the charter is fully flexible. Tell us your preferred destinations at booking.' },
      { question: 'Is fuel included?', answer: 'Yes, fuel, tolls, and parking are all included in the charter price.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/private-car-charter.jpg',
    gallery: [],
    minAge: 0,
    meetingPoint: 'Your hotel / villa, South Bali',
  });

  await upsertVariant(charterVenture.id, {
    title: 'Private Car Charter — MPV (1-5 pax)',
    shortDescription: 'Private MPV charter for 1-5 guests. Toyota Xenia/Avanza class.',
    fulfillmentMode: 'PRIVATE_TRANSFER',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 800000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 3, pricePerPax: 450000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 4, maxPax: 5, pricePerPax: 320000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  await upsertVariant(charterVenture.id, {
    title: 'Private Car Charter — Mini-Bus (6-12 pax)',
    shortDescription: 'Private Mini-Bus charter for 6-12 guests. Toyota HiAce class.',
    fulfillmentMode: 'PRIVATE_TRANSFER',
    priceTiers: [
      { minPax: 6, maxPax: 8, pricePerPax: 280000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 9, maxPax: 12, pricePerPax: 240000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ Private Car Charter (${charterVenture.slug})`);

  // --- Airport Transfer ---
  const airportVenture = await upsertVenture(tenantId, nusaDua.id, {
    slug: 'airport-transfer-bali',
    title: 'Bali Airport Transfer Arrival and Departure Service',
    hook3Sec: 'Reliable airport transfer between Ngurah Rai International Airport and your Bali accommodation.',
    shortDescription: 'Private or shared airport transfer to/from Ngurah Rai (DPS). Meet-and-greet service, flight tracking, and door-to-door convenience.',
    duration: '1-2 hours',
    category: 'Private Transport',
    subcategory: 'Airport Transfer',
    highlights: ['Flight tracking included', 'Meet-and-greet at arrivals', 'Door-to-door service', '24/7 availability'],
    inclusions: ['Private or shared vehicle', 'Airport meet-and-greet', 'Flight tracking', 'Luggage assistance'],
    exclusions: ['Overtime beyond scheduled window', 'Additional stops', 'Tips for driver'],
    itinerary: [
      { time: 'Flexible', activity: 'Driver meets you at arrivals with name board' },
      { time: 'Flexible', activity: 'Direct transfer to hotel/villa or airport' },
    ],
    essentialInfo: {
      perfectFor: ['All travelers', 'Families with children', 'Senior travelers', 'Business travelers'],
      whatToBring: ['Valid ID / passport', 'Flight details', 'Booking confirmation'],
      knowBeforeYouGo: ['Flight tracking included — driver adjusts for delays.', 'Meet-and-greet at arrivals hall with name board.', 'Child seats available on request (IDR 150,000 extra).'],
    },
    faqs: [
      { question: 'Can I book a return transfer?', answer: 'Yes, book separate arrival and departure transfers, or contact us for round-trip pricing.' },
      { question: 'Is child seat available?', answer: 'Yes, child seats available for IDR 150,000 extra. Request at booking.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/airport-transfer.jpg',
    gallery: [],
    minAge: 0,
    meetingPoint: 'Ngurah Rai International Airport (DPS), Arrivals Hall',
  });

  await upsertVariant(airportVenture.id, {
    title: 'Airport Transfer — Private (1-5 pax)',
    shortDescription: 'Private airport transfer for 1-5 guests. MPV class.',
    fulfillmentMode: 'PRIVATE_TRANSFER',
    priceTiers: [
      { minPax: 1, maxPax: 3, pricePerPax: 300000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 4, maxPax: 5, pricePerPax: 220000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  await upsertVariant(airportVenture.id, {
    title: 'Airport Transfer — Shared (per seat)',
    shortDescription: 'Shared airport transfer per seat. Depart on fixed schedule.',
    fulfillmentMode: 'SHARED_TRANSFER',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 150000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 125000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ Airport Transfer (${airportVenture.slug})`);
}

async function seedPillar3(tenantId: string) {
  console.log('🔷 Seeding Pillar 3 — In-Villa Hospitality & Wellness');

  const seminyak = await resolveLocation('Seminyak', 'South', 'Badung', 'Kuta', 'Seminyak');
  const canggu = await resolveLocation('Canggu', 'South', 'Badung', 'Kuta', 'Canggu');
  const nusaDua = await resolveLocation('Nusa Dua', 'South', 'Badung', 'Kuta Selatan', 'Nusa Dua');
  const ubud = await resolveLocation('Ubud', 'Central', 'Gianyar', 'Tegallalang', 'Tegalalang');

  // --- In-Villa Massage ---
  const massageVenture = await upsertVenture(tenantId, seminyak.id, {
    slug: 'in-villa-massage-spa',
    title: 'In-Villa Massage and Spa Treatment Certified Therapist',
    hook3Sec: 'Professional Balinese massage and spa therapy in the privacy of your villa.',
    shortDescription: 'In-villa massage services with certified Balinese therapists. Choose from traditional massage, aromatherapy, or foot reflexology.',
    duration: '2 hours',
    category: 'Wellness & Spa',
    subcategory: 'In-Villa Massage',
    highlights: ['Certified Balinese therapists', 'In-villa privacy', 'Multiple massage types', 'All equipment provided'],
    inclusions: ['Certified therapist', 'Massage table & linens', 'Massage oil', 'Towels & slippers', 'Background music'],
    exclusions: ['Upgrade to premium oil', 'Additional therapist time', 'Late night surcharge (after 19:00)'],
    itinerary: [
      { time: 'Scheduled', activity: 'Therapist arrives at your villa' },
      { time: 'Scheduled', activity: 'Treatment setup & consultation' },
      { time: 'Scheduled', activity: 'Massage treatment (60-120 min)' },
      { time: 'Scheduled', activity: 'Rest & departure' },
    ],
    essentialInfo: {
      perfectFor: ['Couples', 'Solo travelers', 'Families', 'Senior travelers'],
      whatToBring: ['Valid ID', 'Comfortable clothing', 'Towel (optional)'],
      knowBeforeYouGo: ['Therapist arrives 15 minutes before scheduled time.', 'Please ensure adequate space in your villa.', 'Night surcharge IDR 50,000 applies after 19:00 WITA.'],
    },
    faqs: [
      { question: 'Can two people be massaged at once?', answer: 'Yes, we can send two therapists for couples massage. Book 2 pax.' },
      { question: 'Is it safe for pregnant women?', answer: 'Prenatal massage available with doctor clearance. Minimum age 6 years applies.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/in-villa-massage.jpg',
    gallery: [],
    minAge: 6,
    meetingPoint: 'Your villa / accommodation',
  });

  await upsertVariant(massageVenture.id, {
    title: 'In-Villa Massage — 60 Minutes',
    shortDescription: '60-minute Balinese massage in your villa.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 350000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 300000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 8, pricePerPax: 275000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 9, maxPax: 10, pricePerPax: 250000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  await upsertVariant(massageVenture.id, {
    title: 'In-Villa Massage — 90 Minutes',
    shortDescription: '90-minute Balinese massage in your villa.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 500000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 450000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 8, pricePerPax: 400000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 9, maxPax: 10, pricePerPax: 375000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ In-Villa Massage & Spa (${massageVenture.slug})`);

  // --- In-Villa Nails & Beauty ---
  const nailsVenture = await upsertVenture(tenantId, canggu.id, {
    slug: 'in-villa-nails-beauty',
    title: 'In-Villa Nails and Beauty Care 2 Hour Session',
    hook3Sec: 'Professional manicure, pedicure, and beauty services delivered to your villa.',
    shortDescription: 'In-villa nail and beauty treatments by certified technicians. Maximum 10 guests per session.',
    duration: '2 hours',
    category: 'Wellness & Spa',
    subcategory: 'Beauty Care',
    highlights: ['Certified nail technicians', 'In-villa service', 'Maximum 10 guests', 'All tools sanitized'],
    inclusions: ['Certified technician', 'Manicure or pedicure', 'Nail polish', 'Sanitized tools', 'After-care advice'],
    exclusions: ['Gel polish upgrade', 'Nail art', 'Additional services', 'Late night surcharge'],
    itinerary: [
      { time: 'Scheduled', activity: 'Technician arrives at villa' },
      { time: 'Scheduled', activity: 'Treatment setup & consultation' },
      { time: 'Scheduled', activity: 'Nail/beauty treatment (60-120 min)' },
      { time: 'Scheduled', activity: 'Finish & departure' },
    ],
    essentialInfo: {
      perfectFor: ['Groups of friends', 'Bachelorette parties', 'Families', 'Couples'],
      whatToBring: ['Valid ID', 'Comfortable clothing'],
      knowBeforeYouGo: ['Maximum 10 guests per session.', 'All tools are sterilized between clients.', 'Gel polish upgrade available (+IDR 100,000).'],
    },
    faqs: [
      { question: 'How many people can join?', answer: 'Maximum 10 guests per session for quality and hygiene.' },
      { question: 'Is gel polish included?', answer: 'Regular polish is included. Gel polish upgrade available for +IDR 100,000 per person.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/in-villa-nails-beauty.jpg',
    gallery: [],
    minAge: 12,
    meetingPoint: 'Your villa / accommodation',
  });

  await upsertVariant(nailsVenture.id, {
    title: 'Nails & Beauty — Per Guest',
    shortDescription: 'In-villa manicure/pedicure per guest. Max 10 guests per session.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 250000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 5, pricePerPax: 225000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 6, maxPax: 10, pricePerPax: 200000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ In-Villa Nails & Beauty (${nailsVenture.slug})`);

  // --- Private Chef ---
  const chefVenture = await upsertVenture(tenantId, canggu.id, {
    slug: 'in-villa-private-chef',
    title: 'In-Villa Private Chef Balinese Dinner Service',
    hook3Sec: 'Chef-cooked Balinese dinner served in your villa, prepared fresh with local ingredients.',
    shortDescription: 'Private chef service in your villa. Choose from Balinese, Indonesian, or international menu. Fresh local ingredients.',
    duration: '3 hours',
    category: 'Wellness & Spa',
    subcategory: 'Private Chef',
    highlights: ['Private chef at your villa', 'Fresh local ingredients', 'Customizable menu', 'Dinner for up to 10 guests'],
    inclusions: ['Private chef', 'Groceries & ingredients', 'Cooking equipment', 'Plating & service', 'Cleanup'],
    exclusions: ['Alcohol & beverages', 'Premium ingredients (lobster, wagyu)', 'Additional courses'],
    itinerary: [
      { time: 'Scheduled', activity: 'Chef arrives & kitchen setup' },
      { time: 'Scheduled', activity: 'Menu confirmation & prep' },
      { time: 'Scheduled', activity: 'Cooking & plating' },
      { time: 'Scheduled', activity: 'Dinner service & cleanup' },
    ],
    essentialInfo: {
      perfectFor: ['Couples', 'Families', 'Groups', 'Special occasions'],
      whatToBring: ['Valid ID', 'Dining table & chairs', 'Dietary requirements (tell us in advance)'],
      knowBeforeYouGo: ['Please advise dietary requirements 24 hours in advance.', 'Chef brings all cooking equipment and ingredients.', 'Dinner for up to 10 guests.'],
    },
    faqs: [
      { question: 'Can the menu be customized?', answer: 'Yes, choose from Balinese, Indonesian, or international menus. Tell us your preferences.' },
      { question: 'Does the chef clean up?', answer: 'Yes, the chef cleans the kitchen after cooking.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/private-chef.jpg',
    gallery: [],
    minAge: 6,
    meetingPoint: 'Your villa / accommodation',
  });

  await upsertVariant(chefVenture.id, {
    title: 'Private Chef — Per Guest',
    shortDescription: 'Private chef dinner per guest. Max 10 guests.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 600000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 500000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 10, pricePerPax: 450000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ In-Villa Private Chef (${chefVenture.slug})`);

  // --- Photographer ---
  const photoVenture = await upsertVenture(tenantId, seminyak.id, {
    slug: 'in-villa-photographer',
    title: 'In-Villa Personal Photographer 2 Hour Session',
    hook3Sec: 'Professional photographer captures your Bali memories at your villa and nearby scenic spots.',
    shortDescription: 'Personal photographer for 2-hour session at your villa and nearby photo spots. Edited photos delivered digitally.',
    duration: '2 hours',
    category: 'Wellness & Spa',
    subcategory: 'Photography',
    highlights: ['Professional photographer', '2-hour session', 'Edited digital photos', 'Villa + nearby locations'],
    inclusions: ['Professional photographer', '2-hour shooting session', '20+ edited digital photos', 'Online gallery access'],
    exclusions: ['Printed albums', 'Additional hours', 'Location permit fees', 'Outfit changes beyond 3'],
    itinerary: [
      { time: 'Scheduled', activity: 'Photographer arrives at villa' },
      { time: 'Scheduled', activity: 'Villa interior & exterior shots' },
      { time: 'Scheduled', activity: 'Nearby scenic location shots' },
      { time: 'Scheduled', activity: 'Wrap-up & gallery delivery info' },
    ],
    essentialInfo: {
      perfectFor: ['Couples', 'Families', 'Honeymooners', 'Solo travelers'],
      whatToBring: ['Valid ID', 'Outfit changes (max 3)', 'Props (optional)'],
      knowBeforeYouGo: ['Edited photos delivered within 7 days via online gallery.', 'Session includes villa + one nearby location.', 'Maximum 3 outfit changes.'],
    },
    faqs: [
      { question: 'When do I receive photos?', answer: 'Edited photos are delivered within 7 days via online gallery.' },
      { question: 'Can I add more hours?', answer: 'Yes, additional hours available at IDR 500,000 per hour.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/personal-photographer.jpg',
    gallery: [],
    minAge: 6,
    meetingPoint: 'Your villa / accommodation',
  });

  await upsertVariant(photoVenture.id, {
    title: 'Personal Photographer — 2 Hour Session',
    shortDescription: '2-hour photography session at your villa + nearby location.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 2, pricePerPax: 1200000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 3, maxPax: 6, pricePerPax: 950000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 7, maxPax: 10, pricePerPax: 850000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ In-Villa Personal Photographer (${photoVenture.slug})`);

  // --- Traditional Balinese Healing ---
  const healingVenture = await upsertVenture(tenantId, ubud.id, {
    slug: 'traditional-balinese-healing',
    title: 'Traditional Balinese Healing Session Certified',
    hook3Sec: 'Authentic Balinese healing ritual with a traditional balian (healer) in a sacred Ubud setting.',
    shortDescription: 'Traditional Balinese healing (usada) session with a certified balian. Energy cleansing, blessing, and spiritual guidance.',
    duration: '1.5 hours',
    category: 'Wellness & Spa',
    subcategory: 'Traditional Healing',
    highlights: ['Certified balian (healer)', 'Sacred Ubud setting', 'Energy cleansing ritual', 'Spiritual blessing'],
    inclusions: ['Balian consultation', 'Energy cleansing ritual', 'Holy water blessing', 'Traditional offering'],
    exclusions: ['Medical treatment', 'Personal donations', 'Transport'],
    itinerary: [
      { time: 'Scheduled', activity: 'Welcome & consultation with balian' },
      { time: 'Scheduled', activity: 'Energy assessment & diagnosis' },
      { time: 'Scheduled', activity: 'Cleansing ritual with holy water' },
      { time: 'Scheduled', activity: 'Blessing & closing' },
    ],
    essentialInfo: {
      perfectFor: ['Spiritual seekers', 'Wellness travelers', 'Individuals seeking clarity', 'Culture lovers'],
      whatToBring: ['Valid ID', 'Modest clothing', 'Open heart & mind'],
      knowBeforeYouGo: ['This is a spiritual ceremony, not medical treatment.', 'Modest dress required at sacred sites.', 'Balian speaks Balinese & Indonesian; translator available.'],
    },
    faqs: [
      { question: 'Is this a medical treatment?', answer: 'No, this is a traditional spiritual healing ceremony, not medical treatment.' },
      { question: 'Do I need to bring anything?', answer: 'Just your ID and an open heart. Traditional offerings are provided.' },
    ],
    languages: ['en', 'id'],
    difficulty: 'EASY',
    imageUrl: 'https://baliwild.com/images/products/balinese-healing.jpg',
    gallery: [],
    minAge: 6,
    meetingPoint: 'Sacred Healing Space, Ubud',
  });

  await upsertVariant(healingVenture.id, {
    title: 'Balinese Healing — Per Person',
    shortDescription: 'Traditional healing session with certified balian.',
    fulfillmentMode: 'SELF_DRIVE',
    priceTiers: [
      { minPax: 1, maxPax: 1, pricePerPax: 500000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 2, maxPax: 4, pricePerPax: 450000, pricingModel: 'FLAT_PER_GUEST' },
      { minPax: 5, maxPax: 8, pricePerPax: 400000, pricingModel: 'FLAT_PER_GUEST' },
    ],
  });

  console.log(`   ✓ Traditional Balinese Healing (${healingVenture.slug})`);
}

async function main() {
  const tenant = await resolveTenant();
  console.log(`Tenant: ${tenant.domain} (${tenant.id})`);

  await seedPillar2(tenant.id);
  await seedPillar3(tenant.id);

  console.log('\n✅ V1.1 Pillar 2 & 3 seeding complete!');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});