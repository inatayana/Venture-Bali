import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminRole } from '@/lib/adminGuard';
import { recalculateVentureRating } from '@/lib/reviewRating';

const actionSchema = z.object({
  action: z.enum(['approve', 'hide', 'delete', 'remove-photo']),
  photoUrl: z.string().url().optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * Moderate a guest review.
 * - approve: publish (isApproved: true)
 * - hide: unpublish (isApproved: false) - keeps review in DB for audit
 * - delete: permanently remove
 * - remove-photo: remove a specific photo URL from the review
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await requireAdminRole('EDITOR');
  if (!session) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Editor access required' } },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const { action, photoUrl } = actionSchema.parse(await request.json());

    const review = await prisma.review.findUnique({
      where: { id },
      select: {
        id: true,
        photos: true,
        isApproved: true,
        venture: { select: { id: true, slug: true } },
      },
    });

    if (!review) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        { status: 404 }
      );
    }

    const ventureId = review.venture.id;

    if (action === 'approve') {
      await prisma.$transaction(async (tx) => {
        await tx.review.update({ where: { id }, data: { isApproved: true } });
        await recalculateVentureRating(tx, ventureId);
      });
    } else if (action === 'hide') {
      await prisma.$transaction(async (tx) => {
        await tx.review.update({ where: { id }, data: { isApproved: false } });
        await recalculateVentureRating(tx, ventureId);
      });
    } else if (action === 'delete') {
      await prisma.$transaction(async (tx) => {
        await tx.review.delete({ where: { id } });
        await recalculateVentureRating(tx, ventureId);
      });
    } else {
      if (!photoUrl) {
        return NextResponse.json(
          { success: false, error: { code: 'VALIDATION_ERROR', message: 'Missing photo URL' } },
          { status: 400 }
        );
      }
      const photos = Array.isArray(review.photos)
        ? review.photos.filter((value): value is string => typeof value === 'string')
        : [];
      await prisma.review.update({
        where: { id },
        data: { photos: photos.filter((value) => value !== photoUrl) },
      });
    }

    revalidatePath('/admin/reviews');
    revalidatePath(`/experiences/${review.venture.id}/${review.venture.slug}`);

    return NextResponse.json({ success: true, data: { id, action } });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Unknown action' } },
        { status: 400 }
      );
    }
    console.error('Admin review moderation failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Could not update the review' } },
      { status: 500 }
    );
  }
}
