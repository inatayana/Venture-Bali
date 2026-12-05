import { NextResponse } from 'next/server';
import { z } from 'zod';
import { guardAdminRoute } from '@/lib/adminGuard';
import { clientIp, rateLimit } from '@/lib/rateLimit.distributed';
import { generateArticleOutline, generateArticleDraft } from '@/lib/aiArticle';

export const dynamic = 'force-dynamic';

const requestSchema = z.object({
  action: z.enum(['outline', 'draft']),
  title: z.string().trim().min(5).max(200),
  primaryKeyword: z.string().trim().min(2).max(120),
  category: z.string().trim().min(1).max(60),
  destination: z.string().trim().max(60).optional(),
  audience: z.string().trim().max(120).optional(),
  angle: z.string().trim().max(200).optional(),
  intent: z.string().trim().max(60).optional(),
  language: z.enum(['en', 'id']).default('en'),
  outline: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
});

export async function POST(request: Request) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  // Gemini free tier is limited; protect the shared quota.
  const limit = await rateLimit(`admin-ai-article:${clientIp(request)}`, 20, 60 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'RATE_LIMITED', message: 'Too many AI requests. Try again shortly.' },
      },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid AI article request',
          fields: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    if (input.action === 'outline') {
      const result = await generateArticleOutline(input);
      if (!result.data) {
        return NextResponse.json(
          { success: false, error: { code: 'GENERATION_FAILED', message: result.rejection } },
          { status: 422 }
        );
      }
      return NextResponse.json({ success: true, data: result.data, error: null });
    }

    const result = await generateArticleDraft(input, input.outline ?? []);
    if (!result.data) {
      return NextResponse.json(
        { success: false, error: { code: 'GENERATION_FAILED', message: result.rejection } },
        { status: 422 }
      );
    }
    return NextResponse.json({ success: true, data: result.data, error: null });
  } catch (error) {
    console.error('AI article generation failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'GENERATION_FAILED', message: 'The AI request failed' } },
      { status: 500 }
    );
  }
}