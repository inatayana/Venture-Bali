import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { guardAdminRoute } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

const updateSchema = z.object({
  published: z.boolean(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'published must be a boolean' } },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.article.findUnique({ where: { id }, select: { slug: true } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Article not found' } },
        { status: 404 }
      );
    }

    const article = await prisma.article.update({
      where: { id },
      data: { publishedAt: parsed.data.published ? new Date() : null },
      select: { id: true, slug: true, publishedAt: true },
    });

    revalidatePath('/admin/content');
    revalidatePath(`/blog/${existing.slug}`);

    return NextResponse.json({ success: true, data: article });
  } catch (error) {
    console.error('Article publish toggle failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Could not update article' } },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const guard = await guardAdminRoute('ADMIN');
  if (!guard.ok) return guard.response;

  const { id } = await context.params;

  try {
    const existing = await prisma.article.findUnique({ where: { id }, select: { slug: true } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Article not found' } },
        { status: 404 }
      );
    }

    await prisma.article.delete({ where: { id } });

    revalidatePath('/admin/content');
    revalidatePath(`/blog/${existing.slug}`);

    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('Article delete failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Could not delete article' } },
      { status: 500 }
    );
  }
}
