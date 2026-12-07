import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdminRole } from '@/lib/adminGuard';
import {
  ratingMixReminder,
  recalculateVentureRating,
  reviewImportPayloadSchema,
  toStoredPlatform,
} from '@/lib/reviewImport';

/**
 * Import genuine reviews the owner collected on their own OTA accounts.
 * Every row is published with source IMPORTED and its platform label kept, so
 * the public badge never claims a booking that did not happen on BaliWild.
 */
export async function POST(request: NextRequest) {
  const session = await requireAdminRole('EDITOR');
  if (!session) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Editor access required' } },
      { status: 403 }
    );
  }

  let parsed: ReturnType<typeof reviewImportPayloadSchema.safeParse>;
  try {
    parsed = reviewImportPayloadSchema.safeParse(await request.json());
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid JSON body' } },
      { status: 400 }
    );
  }

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parsed.error.errors[0].message },
      },
      { status: 400 }
    );
  }

  const { reviews } = parsed.data;
  const ventureIds = [...new Set(reviews.map((review) => review.ventureId))];

  const ventures = await prisma.venture.findMany({
    where: { id: { in: ventureIds } },
    select: { id: true, slug: true, tenantId: true },
  });
  if (ventures.length !== ventureIds.length) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'One of the selected products does not exist' },
      },
      { status: 400 }
    );
  }

  const ventureById = new Map<string, { id: string; slug: string; tenantId: string }>(ventures.map((venture: { id: string; slug: string; tenantId: string }) => [venture.id, venture]));

  try {
    const result = await prisma.$transaction(async (tx) => {
      await tx.review.createMany({
        data: reviews.map((review) => ({
          ventureId: review.ventureId,
          tenantId: ventureById.get(review.ventureId)!.tenantId,
          source: 'IMPORTED' as const,
          originalPlatform: toStoredPlatform(review.originalPlatform),
          guestName: review.guestName,
          guestLocation: review.guestLocation,
          rating: review.rating,
          comment: review.comment,
          visitDate: new Date(`${review.visitDate}T00:00:00Z`),
          isApproved: true,
          bookingId: null,
          customerId: null,
          inviteId: null,
          photos: [],
        })),
      });

      const recalculated = [];
      for (const ventureId of ventureIds) {
        const summary = await recalculateVentureRating(tx, ventureId);
        recalculated.push({ ventureId, ...summary });
      }
      return recalculated;
    });

    revalidatePath('/admin/reviews');
    for (const venture of ventures) {
      revalidatePath(`/experiences/${venture.id}/${venture.slug}`);
    }

    const importedRatings = reviews.map((review) => review.rating);
    return NextResponse.json({
      success: true,
      data: {
        created: reviews.length,
        ventures: result,
        reminder: ratingMixReminder(0, 0, importedRatings),
      },
    });
  } catch (error) {
    console.error('Real review import failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Could not import the reviews' } },
      { status: 500 }
    );
  }
}
