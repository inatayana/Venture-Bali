import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { verifyReviewAccess } from '@/lib/customerLink';
import { canReviewBooking, reviewBlockedReason, reviewInputSchema } from '@/lib/reviewSchema';
import { assessReviewForPublishing } from '@/lib/reviewModeration';
import { isAllowedReviewPhotoUrl } from '@/lib/reviewPhotos';
import { recalculateVentureRating } from '@/lib/reviewRating';
import { clientIp, rateLimit } from '@/lib/rateLimit.distributed';

/**
 * Submit a review for a paid, finished trip.
 *
 * Authorisation is the customer magic-link token: no account, no password.
 * Reviews are published immediately; the admin panel can delete a bad row.
 */
export async function POST(request: NextRequest) {
  const limit = await rateLimit(`review:${clientIp(request)}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: { code: 'RATE_LIMITED', message: 'Too many review submissions. Try again shortly.' } },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid JSON body' } },
      { status: 400 }
    );
  }

  const parsed = reviewInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parsed.error.errors[0].message },
      },
      { status: 400 }
    );
  }

  const { token, bookingId, rating, comment, guestName, guestLocation, photos } = parsed.data;

  const session = verifyReviewAccess(token, bookingId);
  if (!session) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'This review link is invalid or has expired. Open the link from your booking message.',
        },
      },
      { status: 401 }
    );
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      bookingCode: true,
      customerId: true,
      paymentStatus: true,
      bookingDate: true,
      lifecycleStatus: true,
      review: { select: { id: true } },
      customer: { select: { name: true } },
      tenantId: true,
      variant: {
        select: {
          ventureId: true,
          venture: { select: { id: true, slug: true, title: true, tenantId: true } },
        },
      },
    },
  });

  if (!booking || booking.customerId !== session.customerId || !booking.variant) {
    return NextResponse.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Booking not found' } },
      { status: 404 }
    );
  }

  const reviewable = {
    paymentStatus: booking.paymentStatus,
    bookingDate: booking.bookingDate,
    reviewId: booking.review?.id ?? null,
    lifecycleStatus: booking.lifecycleStatus,
  };

  if (!canReviewBooking(reviewable)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'NOT_REVIEWABLE',
          message: reviewBlockedReason(reviewable) ?? 'This booking cannot be reviewed.',
        },
      },
      { status: 409 }
    );
  }

  const safePhotos = (photos ?? []).filter((url) => isAllowedReviewPhotoUrl(url));
  if ((photos ?? []).length !== safePhotos.length) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'One of the photos is not valid.' },
      },
      { status: 400 }
    );
  }

  const decision = assessReviewForPublishing({
    rating,
    comment,
    verifiedBooking: true,
    photoCount: safePhotos.length,
  });

  const ventureId = booking.variant.ventureId;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.review.create({
        data: {
          ventureId,
          customerId: booking.customerId,
          bookingId: booking.id,
          source: 'VERIFIED_BOOKING',
          rating,
          comment,
          guestName: guestName || null,
          guestLocation: guestLocation || null,
          isApproved: decision.autoPublish,
          photos: safePhotos,
          tenantId: booking.tenantId,
        },
      });
      // Keep Venture.rating in sync with approved reviews, atomically.
      await recalculateVentureRating(tx, ventureId);
    });
  } catch (error) {
    // Unique bookingId guard: two tabs submitting at once.
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'ALREADY_REVIEWED', message: 'You already reviewed this trip.' },
        },
        { status: 409 }
      );
    }
    console.error('Review submission failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Could not save the review' } },
      { status: 500 }
    );
  }

  if (!decision.autoPublish) {
    // Kept as a safety net: today's policy publishes every review.
    console.warn('Review was not auto-published:', decision.reason);
  }

  revalidatePath('/my/bookings');
  revalidatePath('/admin/reviews');
  revalidatePath(`/experiences/${booking.variant.venture.id}/${booking.variant.venture.slug}`);

  return NextResponse.json(
    {
      success: true,
      data: {
        pendingModeration: !decision.autoPublish,
        published: decision.autoPublish,
      },
    },
    { status: 201 }
  );
}
