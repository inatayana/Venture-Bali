import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { guardAdminRoute } from '@/lib/adminGuard';
import { validateSeoContent } from '@/lib/seoValidate';
import { readingTimeMinutes } from '@/lib/seoValidate';

export const dynamic = 'force-dynamic';

const relatedVentureIds = z.array(z.string().trim().min(1).max(40)).max(20).default([]);

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
  primaryKeyword: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(140),
  metaDescription: z.string().trim().max(400).default(''),
  category: z.string().trim().min(1).max(60),
  content: z.string().min(1),
  excerpt: z.string().trim().max(400).optional(),
  ogImage: z.string().trim().max(500).optional(),
  canonicalUrl: z.string().trim().max(500).optional(),
  sourceUrls: z.array(z.string().trim().max(500)).max(20).default([]),
  sectionOutline: z.array(z.string().trim().max(200)).max(50).default([]),
  faq: z
    .array(z.object({ question: z.string().trim().min(1).max(300), answer: z.string().trim().min(1).max(2000) }))
    .max(20)
    .default([]),
  lang: z.enum(['en', 'id']).default('en'),
  status: z.enum(['DRAFT', 'IN_REVIEW']).default('DRAFT'),
  ventureId: z.string().trim().max(40).optional(),
  relatedVentureIds,
  destination: z.string().trim().max(60).optional(),
  intent: z.string().trim().max(60).optional(),
  audience: z.string().trim().max(120).optional(),
  angle: z.string().trim().max(200).optional(),
  cta: z.string().trim().max(200).optional(),
  wordCount: z.number().int().min(0).max(5000).optional(),
  createdBy: z.string().trim().max(120).optional(),
});

export async function GET(request: Request) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get('limit') ?? '50') || 50));
  const skip = (page - 1) * pageSize;

  try {
    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        orderBy: { updatedAt: 'desc' },
        take: pageSize,
        skip,
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          status: true,
          publishedAt: true,
          scheduledFor: true,
          seoScore: true,
          aiGenerated: true,
          lang: true,
          updatedAt: true,
        },
      }),
      prisma.article.count(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        articles,
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
      error: null,
    });
  } catch (error) {
    console.error('Failed to load articles:', error);
    return NextResponse.json(
      { success: false, error: { code: 'LOAD_FAILED', message: 'Failed to load articles' } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Invalid request body' } },
      { status: 400 }
    );
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'The article is invalid',
          fields: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  const input = parsed.data;

  // The shared validator is the single gate for manual and AI content.
  const validation = validateSeoContent({
    title: input.title,
    primaryKeyword: input.primaryKeyword,
    slug: input.slug,
    metaDescription: input.metaDescription,
    category: input.category,
    content: input.content,
    excerpt: input.excerpt,
    sourceUrls: input.sourceUrls,
  });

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

  const relatedIds = Array.from(new Set([input.ventureId, ...input.relatedVentureIds].filter(Boolean))) as string[];

  try {
    const created = await prisma.article.create({
      data: {
        slug: input.slug,
        title: { [input.lang]: input.title } as unknown as object,
        content: input.content,
        metaDesc: { [input.lang]: input.metaDescription } as unknown as object,
        keywords: [input.primaryKeyword],
        tags: [input.category, input.destination].filter(Boolean) as string[],
        primaryKeyword: input.primaryKeyword,
        excerpt: input.excerpt ?? null,
        ogImage: input.ogImage ?? null,
        canonicalUrl: input.canonicalUrl ?? null,
        readingTime: readingTimeMinutes(input.content),
        status: input.status,
        sourceUrls: input.sourceUrls as unknown as object,
        sectionOutline: input.sectionOutline as unknown as object,
        faq: input.faq as unknown as object,
        seoScore: validation.score,
        lang: input.lang,
        ventureId: input.ventureId ?? null,
      },
      select: { id: true, slug: true, status: true, publishedAt: true },
    });

    if (relatedIds.length > 0) {
      await prisma.articleVenture.createMany({
        data: relatedIds.map((ventureId) => ({ articleId: created.id, ventureId })),
        skipDuplicates: true,
      });
    }

    if (input.destination || input.intent || input.audience || input.angle || input.cta) {
      await prisma.contentBrief.create({
        data: {
          articleId: created.id,
          primaryKeyword: input.primaryKeyword,
          category: input.category,
          destination: input.destination ?? null,
          intent: input.intent ?? null,
          audience: input.audience ?? null,
          angle: input.angle ?? null,
          cta: input.cta ?? null,
          suggestedLinks: relatedIds as unknown as object,
          wordCount: input.wordCount ?? null,
          createdBy: input.createdBy ?? guard.session.email,
        },
      });
    }

    revalidatePath('/admin/content');
    revalidatePath('/blog');

    return NextResponse.json({
      success: true,
      data: { ...created, seoScore: validation.score },
      error: null,
    });
  } catch (error) {
    console.error('Manual article create failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'CREATE_FAILED', message: 'Could not create the article' } },
      { status: 500 }
    );
  }
}