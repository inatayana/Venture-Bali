/**
 * Owner Financial Ledger — server-side data loader.
 *
 * Queries existing Prisma models (Booking, Payment, Refund, Variant, Vendor,
 * Venture) and maps them to the pure `FinanceBookingInput` shape consumed by
 * `buildFinanceReport`. No schema migration required.
 *
 * Falls back to an empty report when the database is not configured (offline /
 * local demo builds), mirroring the pattern in `src/app/admin/reports`.
 */

import { prisma, isDatabaseConfigured } from './prisma';
import type { FinanceBookingInput } from './financeLedger';
import type { Prisma } from '@prisma/client';

/**
 * Compute the commission (COGS) owed to the executing vendor for a booking.
 *
 * Vendor.commissionType:
 *   - PERCENTAGE: commissionValue is a percent (e.g. 30 => 30% of totalPrice)
 *   - FIXED:      commissionValue is a fixed IDR amount per booking
 *   - null vendor / null commissionValue => 0
 */
export function computePartnerCost(
  totalPrice: number,
  commissionType: string | null | undefined,
  commissionValue: number | null | undefined,
): number {
  if (commissionValue == null || commissionValue <= 0) return 0;
  if (commissionType === 'FIXED') return Math.round(commissionValue);
  // Default to PERCENTAGE
  return Math.round((totalPrice * commissionValue) / 100);
}

/**
 * Load finance booking inputs from the database.
 * Returns [] when the DB is not configured.
 */
export async function loadFinanceBookings(
  fromDate?: string | null,
  toDate?: string | null,
): Promise<FinanceBookingInput[]> {
  if (!isDatabaseConfigured()) return [];

  const where: Prisma.BookingWhereInput = {};
  if (fromDate || toDate) {
    where.bookingDate = {};
    if (fromDate) where.bookingDate.gte = fromDate;
    if (toDate) where.bookingDate.lte = toDate;
  }

  const bookings = await prisma.booking.findMany({
    where,
    select: {
      bookingCode: true,
      bookingDate: true,
      paxCount: true,
      fulfillmentMode: true,
      totalPrice: true,
      paymentStatus: true,
      lifecycleStatus: true,
      payment: { select: { grossAmount: true } },
      refund: { select: { amountIdr: true, feeIdr: true } },
      variant: {
        select: {
          ventureId: true,
          vendor: { select: { commissionType: true, commissionValue: true } },
          venture: { select: { title: true, id: true } },
        },
      },
    },
    orderBy: { bookingDate: 'desc' },
    take: 10000,
  });

  return bookings.map((b) => {
    const totalPrice = b.totalPrice ?? 0;
    const commissionType = b.variant?.vendor?.commissionType;
    const commissionValue = b.variant?.vendor?.commissionValue;
    const partnerCostIdr = computePartnerCost(
      totalPrice,
      commissionType ?? null,
      commissionValue ?? null,
    );

    // Pax breakdown for infants (never priced) — use paxCount as billable pax.
    const paxCount = b.paxCount ?? 0;

    return {
      bookingCode: b.bookingCode,
      bookingDate: b.bookingDate,
      productTitle: b.variant?.venture?.title ?? 'Unknown',
      ventureId: b.variant?.venture?.id ?? 'unknown',
      paxCount,
      adultsCount: paxCount,
      kidsCount: 0,
      youthCount: 0,
      fulfillmentMode: b.fulfillmentMode ?? 'SELF_DRIVE',
      totalPrice,
      paymentStatus: b.paymentStatus ?? 'PENDING',
      lifecycleStatus: b.lifecycleStatus ?? 'AWAITING_PAYMENT',
      partnerCostIdr,
      refundAmountIdr: b.refund?.amountIdr ?? 0,
      refundFeeIdr: b.refund?.feeIdr ?? 0,
      paymentGrossIdr: b.payment?.grossAmount ?? 0,
    };
  });
}