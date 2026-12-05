import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { guardAdminRoute } from '@/lib/adminGuard';
import { clientIp, rateLimit } from '@/lib/rateLimit.distributed';

export const dynamic = 'force-dynamic';

const rowSchema = z.object({
  url: z.string().trim().min(1).max(500),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  impressions: z.number().int().min(0).default(0),
  clicks: z.number().int().min(0).default(0),
  ctr: z.number().min(0).max(1).default(0),
  position: z.number().min(0).default(0),
});

const importSchema = z.object({
  source: z.enum(['GSC', 'GA4']),
  rows: z.array(rowSchema).min(1).max(5000),
});

export async function POST(request: Request) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const limit = await rateLimit(`admin-growth-import:${clientIp(request)}`, 30, 60 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: { code: 'RATE_LIMITED', message: 'Too many imports. Try again shortly.' } },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Invalid import payload', fields: parsed.error.flatten().fieldErrors },
      },
      { status: 400 }
    );
  }

  const { source, rows } = parsed.data;

  try {
    let imported = 0;
    for (const row of rows) {
      const date = new Date(`${row.date}T00:00:00.000Z`);
      const data = {
        impressions: row.impressions,
        clicks: row.clicks,
        ctr: row.ctr,
        position: row.position,
      };
      await prisma.searchMetric.upsert({
        where: { url_date_source: { url: row.url, date, source } },
        create: { url: row.url, date, source, ...data },
        update: data,
      });
      imported += 1;
    }

    return NextResponse.json({ success: true, data: { imported, source }, error: null });
  } catch (error) {
    console.error('Growth import failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'IMPORT_FAILED', message: 'Could not import the rows' } },
      { status: 500 }
    );
  }
}