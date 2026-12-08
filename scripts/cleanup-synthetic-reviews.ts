/**
 * BaliWild — one-off cleanup for retired synthetic launch reviews.
 * ---------------------------------------------------------------
 * `prisma/seed-reviews.ts` was removed because it fabricated reviews. This
 * script finds only the rows that script could have created and removes them.
 *
 * SAFETY:
 *   - Dry-run by default. Nothing is written unless `--confirm` is passed.
 *   - A row is considered synthetic only when ALL signals match: source
 *     IMPORTED, no booking/customer/invite, no photos, a name and location
 *     from the retired seed pools, and a comment matching a retired template.
 *   - After deletion, each affected product's stored `Venture.rating` is
 *     recalculated from its remaining approved (real) reviews. A product with
 *     no real reviews gets 0, never the misleading editorial 5.0 fallback.
 *
 * Usage:
 *   npm run reviews:cleanup            # print the plan, change nothing
 *   npm run reviews:cleanup -- --confirm
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Pools copied verbatim from the retired script so detection stays exact.
const GUEST_NAMES = [
  'Budi Santoso', 'Sari Wulandari', 'Putu Ayu', 'Wayan Adi', 'Rizky Pratama',
  'Dewi Anggraini', 'Fajar Nugroho', 'Andini Puspita', 'Gede Surya', 'Intan Permata',
  'James Carter', 'Emma Fischer', 'Lucas Moreau', 'Hannah Lee', 'Sarah Whitfield',
  'Tom Baker', 'Miyu Tanaka', 'Andre Costa', 'Chloe Dubois', 'Daniel Kim',
] as const;

const GUEST_LOCATIONS = [
  'Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang', 'Medan',
  'Singapore', 'Kuala Lumpur', 'Sydney', 'Melbourne', 'London', 'Berlin',
  'Tokyo', 'Seoul', 'Amsterdam', 'Los Angeles',
] as const;

const COMMENT_TEMPLATES = [
  'Booked {title} on our second day in Bali and it ended up the highlight of the trip. The guide kept the whole group safe and still made it fun.',
  'Everything matched the description — pickup on time, {hours} of pure fun, and photos we will keep forever. Worth every rupiah.',
  'Was nervous at first since it was my first time, but the briefing was clear and the team was patient. {place} views along the route are unreal.',
  'Great value for {hours}. The crew knew exactly where to stop for the best spots away from the crowds.',
  'Our family loved it. Safety gear was in good condition and the guide double-checked everyone before we started.',
  'Smooth from booking to drop-off. WhatsApp confirmation the night before made it stress-free.',
  '{place} is beautiful, but what made it special was how professional the team was. Would book again with friends.',
  'Did the {hours} session with my partner — not overcrowded, good pace, amazing scenery. Highly recommended.',
  'The guide shared a lot about the local area during the trip, which was a nice bonus on top of the adventure itself.',
  'Slot booking was easy and the meeting point instructions were exact. No waiting around at all.',
  'First time trying something like this and I am already planning to come back with a bigger group.',
  'Well organised, fair price and genuinely friendly guides. The photos they took were a great bonus.',
  'Adrenaline from start to finish! Fitness level needed is moderate, older friends in our group managed fine.',
  'Cancelled our original plan to fit this in — zero regrets. The scenery around {place} is something else.',
  'Professional operation from start to finish. Equipment well maintained and safety clearly taken seriously.',
] as const;

const SHORT_TEMPLATES = [
  'Amazing experience, great guide!',
  'Highlight of our Bali trip.',
  'Well organised and safe. Recommended!',
  'Fun, professional team, beautiful scenery.',
  'Perfect for first-timers like us.',
  'Great value — booked again for next visit.',
  'Smooth pickup, awesome route.',
  'Our group had a blast. Thank you!',
] as const;

const PLACEHOLDERS: ReadonlySet<string> = new Set(['{title}', '{place}', '{hours}']);

/** Turn a seed template into an anchored regex with wildcards for the 3 slots. */
function templateToRegExp(template: string): RegExp {
  const source = template
    .split(/(\{title\}|\{place\}|\{hours\})/)
    .map((part) =>
      PLACEHOLDERS.has(part) ? '[\\s\\S]+?' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    )
    .join('');
  return new RegExp(`^${source}$`);
}

const TEMPLATE_PATTERNS = [...COMMENT_TEMPLATES, ...SHORT_TEMPLATES].map(templateToRegExp);
const NAME_POOL: ReadonlySet<string> = new Set(GUEST_NAMES);
const LOCATION_POOL: ReadonlySet<string> = new Set(GUEST_LOCATIONS);

interface SyntheticCandidate {
  id: string;
  ventureId: string;
  rating: number;
  comment: string;
  guestName: string | null;
  guestLocation: string | null;
  photos: unknown;
}

function isSynthetic(review: SyntheticCandidate): boolean {
  if (!review.guestName || !NAME_POOL.has(review.guestName.trim())) return false;
  if (!review.guestLocation || !LOCATION_POOL.has(review.guestLocation.trim())) return false;
  if (!Array.isArray(review.photos) || review.photos.length > 0) return false;
  return TEMPLATE_PATTERNS.some((pattern) => pattern.test(review.comment));
}

async function main(): Promise<void> {
  const confirmed = process.argv.includes('--confirm');

  // An imported review from another platform can have a booking or invite
  // attached only by data error, so require the retired seed's empty links.
  const candidates = await prisma.review.findMany({
    where: {
      source: 'IMPORTED',
      bookingId: null,
      customerId: null,
      inviteId: null,
    },
    select: {
      id: true,
      ventureId: true,
      rating: true,
      comment: true,
      guestName: true,
      guestLocation: true,
      photos: true,
    },
  });

  const synthetic = candidates.filter(isSynthetic);
  const ventureIds = [...new Set(synthetic.map((review: { ventureId: string }) => review.ventureId))];

  console.log(
    `Synthetic launch reviews: ${synthetic.length} row(s) across ${ventureIds.length} product(s).`
  );
  for (const review of synthetic) {
    console.log(`  ${review.id} · ${review.ventureId} · ${review.rating}★ · ${review.comment.slice(0, 64)}…`);
  }

  if (!confirmed) {
    console.log('\nDry run — nothing was changed. Re-run with --confirm to delete and recalculate.');
    return;
  }

  if (synthetic.length === 0) {
    console.log('\nNothing to delete.');
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.review.deleteMany({ where: { id: { in: synthetic.map((review: { id: string }) => review.id) } } });

    for (const ventureId of ventureIds) {
      const approved = await tx.review.findMany({
        where: { ventureId, isApproved: true },
        select: { rating: true },
      });
      const average =
        approved.length === 0
          ? 0
          : Math.round(
              (approved.reduce((sum: number, review: { rating: number }) => sum + review.rating, 0) / approved.length) * 10
            ) / 10;
      await tx.venture.update({ where: { id: ventureId }, data: { rating: average } });
      console.log(`  ${ventureId}: ${average.toFixed(1)}★ from ${approved.length} real review(s)`);
    }
  });

  console.log(`\nDeleted ${synthetic.length} synthetic review(s). Ratings recalculated.`);
}

main()
  .catch((error) => {
    console.error('Synthetic review cleanup failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
