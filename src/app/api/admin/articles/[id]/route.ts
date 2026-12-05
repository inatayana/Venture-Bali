import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { guardAdminRoute } from '@/lib/adminGuard';
import type { AdminRole } from '@/lib/adminSession';
import { validateSeoContent, readingTimeMinutes } from '@/lib/seoValidate';
import { canTransition, effectiveStatus, type ArticleStatus } from '@/lib/articleStatus';
import { getBaseUrl } from '@/lib/seo';
import { isIndexNowConfigured, submitIndexNow } from '@/lib/indexNow';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const statusEnum = z.enum(['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED']);

const updateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  primaryKeyword: z.string().trim().min(1).max(120).optional(),
  slug: z.string().trim().min(1).max(140).optional(),
  metaDescription: z.string().trim().max(400).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  content: z.string().min(1).optional(),
  excerpt: z.string().trim().max(400).optional(),
  destination: z.string().trim().max(60).optional(),
  ogImage: z.string().trim().max(500).optional(),
  canonicalUrl: z.string().trim().max(500).optional(),
  sourceUrls: z.array(z.string().trim().max(500)).max(20).optional(),
  sectionOutline: z.array(z.string().trim().max(200)).max(50).optional(),
  faq: z
    .array(z.object({ question: z.string().trim().min(1).max(300), answer: z.string().trim().min(1).max(2000) }))
    .max(20)
    .optional(),
  lang: z.enum(['en', 'id']).optional(),
  status: statusEnum.optional(),
  scheduledFor: z.string().trim().max(40).optional(),
  ventureId: z.string().trim().max(40).nullable().optional(),
  relatedVentureIds: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
});

function toWorkflowRole(role: AdminRole): 'EDITOR' | 'ADMIN' {
  return role === 'EDITOR' ? 'EDITOR' : 'ADMIN';
}

function readLang(value: unknown, fallback: string): 'en' | 'id' {
  if (typeof value === 'string' && (value === 'en' || value === 'id')) return value;
  return fallback === 'id' ? 'id' : 'en';
}

function readText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    const row = value as Record<string, unknown>;
    if (typeof row.en === 'string') return row.en;
    if (typeof row.id === 'string') return row.id;
  }
  return '';
}

export async function GET(_request: Request, context: RouteContext) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  try {
    const article = await prisma.article.findUnique({
      where: { id },
      include: { relatedVentures: { select: { ventureId: true } } },
    });
    if (!article) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Article not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: article, error: null });
  } catch (error) {
    console.error('Failed to load article:', error);
    return NextResponse.json(
      { success: false, error: { code: 'LOAD_FAILED', message: 'Failed to load article' } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;
  const role = toWorkflowRole(guard.session.role);

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid update payload',
          fields: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 }
    );
  }
  const input = parsed.data;

  try {
    const existing = await prisma.article.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        title: true,
        metaDesc: true,
        content: true,
        tags: true,
        lang: true,
        primaryKeyword: true,
        status: true,
        publishedAt: true,
        scheduledFor: true,
      },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Article not found' } },
        { status: 404 }
      );
    }

    const currentStatus = effectiveStatus(existing);
    const data: Record<string, unknown> = {};

    // Field edits (merged + revalidated through the shared validator).
    const hasFieldEdits =
      input.title !== undefined ||
      input.primaryKeyword !== undefined ||
      input.slug !== undefined ||
      input.metaDescription !== undefined ||
      input.category !== undefined ||
      input.content !== undefined;

    if (hasFieldEdits) {
      const lang = readLang(input.lang, readLang(existing.lang, 'en'));
      const existingTags = Array.isArray(existing.tags) ? (existing.tags as string[]) : [];
      const merged = {
        title: input.title ?? readText(existing.title),
        primaryKeyword: input.primaryKeyword ?? readText(existing.primaryKeyword) ?? '',
        slug: input.slug ?? existing.slug,
        metaDescription: input.metaDescription ?? readText(existing.metaDesc),
        category: input.category ?? existingTags[0] ?? '',
        content: input.content ?? existing.content,
        excerpt: input.excerpt,
        sourceUrls: input.sourceUrls,
      };

      const validation = validateSeoContent(merged);
      if (validation.errors.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'SEO_VALIDATION_FAILED',
              message: 'The article violates the SEO content rules',
              fields: { seo: validation.errors },
              score: validation.score,
            },
          },
          { status: 422 }
        );
      }

      data.title = { [lang]: merged.title } as unknown as object;
      data.metaDesc = { [lang]: merged.metaDescription } as unknown as object;
      data.slug = merged.slug;
      data.content = merged.content;
      data.primaryKeyword = merged.primaryKeyword;
      data.keywords = [merged.primaryKeyword];
      data.tags = [merged.category, (input.destination as string | undefined) ?? existingTags[1]].filter(
        Boolean
      ) as string[];
      data.readingTime = readingTimeMinutes(merged.content);
      data.seoScore = validation.score;
      data.lang = lang;
      if (input.excerpt !== undefined) data.excerpt = input.excerpt;
      if (input.ogImage !== undefined) data.ogImage = input.ogImage;
      if (input.canonicalUrl !== undefined) data.canonicalUrl = input.canonicalUrl;
      if (input.sourceUrls !== undefined) data.sourceUrls = input.sourceUrls as unknown as object;
      if (input.sectionOutline !== undefined) data.sectionOutline = input.sectionOutline as unknown as object;
      if (input.faq !== undefined) data.faq = input.faq as unknown as object;
      data.lastReviewedAt = new Date();
    }

    // Status transition (role-gated).
    if (input.status && input.status !== currentStatus) {
      const target = input.status as ArticleStatus;
      const check = canTransition(currentStatus, target, role);
      if (!check.ok) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'INVALID_TRANSITION', message: check.reason ?? 'Invalid status transition' },
          },
          { status: role === 'EDITOR' ? 403 : 409 }
        );
      }
      data.status = target;
      if (target === 'PUBLISHED') {
        data.publishedAt = existing.publishedAt ?? new Date();
      } else if (target === 'DRAFT' || target === 'ARCHIVED') {
        data.publishedAt = null;
      } else if (target === 'SCHEDULED') {
        const when = input.scheduledFor ? new Date(input.scheduledFor) : existing.scheduledFor;
        if (!when || Number.isNaN(when.getTime()) || when <= new Date()) {
          return NextResponse.json(
            {
              success: false,
              error: { code: 'INVALID_SCHEDULE', message: 'A future scheduledFor is required to schedule.' },
            },
            { status: 422 }
          );
        }
        data.scheduledFor = when;
        data.publishedAt = null;
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ success: true, data: { id, unchanged: true }, error: null });
    }

    const updated = await prisma.article.update({
      where: { id },
      data,
      select: { id: true, slug: true, status: true, publishedAt: true, seoScore: true },
    });

    if (input.relatedVentureIds) {
      await prisma.articleVenture.deleteMany({ where: { articleId: id } });
      if (input.relatedVentureIds.length > 0) {
        await prisma.articleVenture.createMany({
          data: input.relatedVentureIds.map((ventureId) => ({ articleId: id, ventureId })),
          skipDuplicates: true,
        });
      }
    }

    revalidatePath('/admin/content');
    revalidatePath('/blog');
    if (existing.slug !== updated.slug) revalidatePath(`/blog/${existing.slug}`);
    revalidatePath(`/blog/${updated.slug}`);

    // Push the live URL to IndexNow on publish (or content edit of a live post).
    const targetStatus = (data.status as ArticleStatus | undefined) ?? currentStatus;
    if (isIndexNowConfigured() && targetStatus === 'PUBLISHED') {
      void submitIndexNow([`${getBaseUrl()}/blog/${updated.slug}`]).catch(() => undefined);
    }

    return NextResponse.json({ success: true, data: updated, error: null });
  } catch (error) {
    console.error('Article update failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'UPDATE_FAILED', message: 'Could not update the article' } },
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