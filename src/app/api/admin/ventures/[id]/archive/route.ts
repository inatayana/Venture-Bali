import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdminRole } from '@/lib/adminGuard';

interface RouteParams {
  params: Promise<{ id: string }>;
}

const archiveSchema = z.object({
  isAvailable: z.boolean(),
});

/** Archive or restore a product (soft delete). */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await requireAdminRole('EDITOR');
  if (!session) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Editor access required' } },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Invalid JSON body' } },
      { status: 400 },
    );
  }

  const parsed = archiveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid archive payload',
          fields: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 },
    );
  }

  const { isAvailable } = parsed.data;
  const { id } = await params;

  const existing = await prisma.venture.findUnique({
    where: { id },
    select: { id: true, slug: true, title: true, isAvailable: true },
  });

  if (!existing) {
    return NextResponse.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } },
      { status: 404 },
    );
  }

  if (existing.isAvailable === isAvailable) {
    return NextResponse.json(
      { success: false, error: { code: 'NO_CHANGE', message: 'Product already has that status' } },
      { status: 400 },
    );
  }

  try {
    const venture = await prisma.venture.update({
      where: { id },
      data: { isAvailable },
      select: { id: true, slug: true, title: true, isAvailable: true },
    });

    // Revalidate all relevant paths
    revalidatePath('/');
    revalidatePath('/admin/ventures');
    revalidatePath(`/admin/ventures/${id}`);
    revalidatePath(`/admin/ventures/${id}/edit`);
    revalidatePath('/sitemap.xml');
    revalidatePath(`/experiences/${id}/${existing.slug}`);
    revalidatePath('/experiences');
    revalidatePath('/adventures');
    revalidatePath('/activities');

    return NextResponse.json({ success: true, data: venture });
  } catch (error) {
    console.error('Archive/Restore product failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'UPDATE_FAILED', message: 'Could not update the product status' } },
      { status: 500 },
    );
  }
}