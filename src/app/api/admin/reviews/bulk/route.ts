import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminRole } from '@/lib/adminGuard';
import { recalculateVentureRating } from '@/lib/reviewRating';

const bulkSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(100),
  action: z.enum(['approve', 'delete']),
});

/** Approve or delete up to 100 reviews in one action. */
export async function POST(request: NextRequest) {
  const session = await requireAdminRole('EDITOR');
  if (!session) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Editor access required' } },
      { status: 403 }
    );
  }

  try {
    const { ids, action } = bulkSchema.parse(await request.json());

    const reviews = await prisma.review.findMany({
      where: { id: { in: ids } },
      select: { id: true, venture: { select: { id: true, slug: true } } },
    });
    if (reviews.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'No matching reviews' } },
        { status: 404 }
      );
    }

    const ventureIds = Array.from(new Set<string>(reviews.map((review: { venture: { id: string } }) => review.venture.id)));

    if (action === 'approve') {
      await prisma.$transaction(async (tx) => {
        await tx.review.updateMany({
          where: { id: { in: reviews.map((review: { id: string }) => review.id) } },
          data: { isApproved: true },
        });
        for (const ventureId of ventureIds) {
          await recalculateVentureRating(tx, ventureId);
        }
      });
    } else {
      await prisma.$transaction(async (tx) => {
        await tx.review.deleteMany({
          where: { id: { in: reviews.map((review: { id: string }) => review.id) } },
        });
        for (const ventureId of ventureIds) {
          await recalculateVentureRating(tx, ventureId);
        }
      });
    }

    revalidatePath('/admin/reviews');
    const ventureMap = new Map<string, { id: string; slug: string }>(reviews.map((review: { venture: { id: string; slug: string } }) => [review.venture.id, review.venture]));
    for (const venture of ventureMap.values()) {
      revalidatePath(`/experiences/${venture.id}/${venture.slug}`);
    }

    return NextResponse.json({
      success: true,
      data: { updated: reviews.length, action },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: error.errors[0].message } },
        { status: 400 }
      );
    }
    console.error('Bulk review action failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Could not update reviews' } },
      { status: 500 }
    );
  }
}
