/**
 * Idempotent live-coupon sync (no DB migration).
 *
 * Usage:
 *   node scripts/update-coupon.mjs [CODE] [PERCENT]
 *   node scripts/update-coupon.mjs TRYBALI2026 20
 *
 * Loads DATABASE_URL from .env when not already set, prints the BEFORE state,
 * upserts the coupon with an explicit validity window, then prints AFTER.
 * Safe to re-run (preserves usedCount).
 */
import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  try {
    const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
    for (const line of env.split(/\r?\n/)) {
      const m = line.match(/^\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) {
        process.env.DATABASE_URL = m[1].trim().replace(/^["']|["']$/g, '');
        break;
      }
    }
  } catch {
    /* no .env */
  }
}
loadEnv();

const CODE = (process.argv[2] || 'TRYBALI2026').trim().toUpperCase();
const DISCOUNT = Number(process.argv[3] || 20);
const VALID_FROM = new Date('2026-12-06T00:00:00.000Z');
const VALID_UNTIL = new Date('2026-12-31T23:59:59.999Z');
const LABEL = `Try Bali 2026 — ${DISCOUNT}% off · 6–31 Dec 2026`;
const USAGE_LIMIT = 100;

const prisma = new PrismaClient();

(async () => {
  try {
    const before = await prisma.coupon.findUnique({ where: { code: CODE } });
    console.log(
      'BEFORE:',
      before
        ? {
            code: before.code,
            label: before.label,
            discountPercent: before.discountPercent,
            validFrom: before.validFrom,
            validUntil: before.validUntil,
            isActive: before.isActive,
            usageLimit: before.usageLimit,
            usedCount: before.usedCount,
          }
        : '(not found — will create)'
    );

    const coupon = await prisma.coupon.upsert({
      where: { code: CODE },
      update: {
        label: LABEL,
        discountPercent: DISCOUNT,
        minPax: 1,
        validFrom: VALID_FROM,
        validUntil: VALID_UNTIL,
        isActive: true,
        usageLimit: USAGE_LIMIT,
      },
      create: {
        code: CODE,
        label: LABEL,
        discountPercent: DISCOUNT,
        minPax: 1,
        validFrom: VALID_FROM,
        validUntil: VALID_UNTIL,
        isActive: true,
        usageLimit: USAGE_LIMIT,
      },
    });

    console.log('AFTER:', {
      code: coupon.code,
      label: coupon.label,
      discountPercent: coupon.discountPercent,
      validFrom: coupon.validFrom,
      validUntil: coupon.validUntil,
      isActive: coupon.isActive,
      usageLimit: coupon.usageLimit,
      usedCount: coupon.usedCount,
    });
    console.log(
      `✅ Coupon ${CODE} synced → ${DISCOUNT}% (valid ${VALID_FROM.toISOString().slice(0, 10)} → ${VALID_UNTIL.toISOString().slice(0, 10)}).`
    );
  } catch (e) {
    console.error('❌ Failed:', e.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
})();