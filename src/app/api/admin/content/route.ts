import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  addInternalLinks,
  generateArticle,
  getLinkableVentures,
  saveArticle,
} from '@/lib/aiContent';
import { prisma } from '@/lib/prisma';
import { guardAdminRoute } from '@/lib/adminGuard';
import { clientIp, rateLimit } from '@/lib/rateLimit.distributed';

export const dynamic = 'force-dynamic';

const generateSchema = z.object({
  title: z.string().trim().min(45).max(60),
  primaryKeyword: z.string().trim().min(2).max(80),
  category: z.string().trim().min(1),
  destination: z.string().trim().max(60).optional(),
  ventureSlug: z.string().trim().max(120).optional(),
  language: z.enum(['en', 'id']).default('en'),
  publish: z.boolean().default(false),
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
        orderBy: { createdAt: 'desc' },
        take: pageSize,
        skip,
        select: {
          id: true,
          slug: true,
          title: true,
          keywords: true,
          tags: true,
          publishedAt: true,
          aiGenerated: true,
          createdAt: true,
        },
      }),
      prisma.article.count(),
    ]);

    const ventures = await getLinkableVentures();

    return NextResponse.json({
      success: true,
      data: {
        articles,
        ventures,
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

  // Gemini free tier is limited (~20 requests/day). Protect the endpoint so a
  // single operator cannot silently exhaust the shared quota.
  const limit = await rateLimit(`admin-content:${clientIp(request)}`, 20, 60 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many article generations. Try again shortly.',
        },
      },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_JSON', message: 'Invalid request body' } },
      { status: 400 }
    );
  }

  const parsed = generateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'The article request is invalid',
          fields: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  const articleRequest = parsed.data;

  try {
    const { article, rejection } = await generateArticle(articleRequest);

    if (!article) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'GENERATION_FAILED', message: rejection ?? 'The article could not be generated' },
        },
        { status: 422 }
      );
    }

    // Link to the catalogue automatically.
    const ventures = await getLinkableVentures();
    const content = addInternalLinks(article.content, ventures);

    const target = articleRequest.ventureSlug
      ? await prisma.venture.findUnique({
          where: { slug: articleRequest.ventureSlug },
          select: { id: true },
        })
      : null;

    const saved = await saveArticle(
      { ...article, content },
      { publish: articleRequest.publish, ventureId: target?.id, language: articleRequest.language }
    );

    return NextResponse.json({
      success: true,
      data: {
        id: saved.id,
        slug: saved.slug,
        title: article.title,
        metaDescription: article.metaDescription,
        keywords: article.keywords,
        tags: article.tags,
        published: articleRequest.publish,
        contentLength: content.length,
      },
      error: null,
    });
  } catch (error) {
    console.error('Article generation failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'GENERATION_FAILED', message: 'The article could not be generated' } },
      { status: 500 }
    );
  }
}
