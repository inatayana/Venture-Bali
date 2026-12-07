import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { guardAdminRoute } from '@/lib/adminGuard';
import { loadFinanceBookings } from '@/lib/financeLoader';
import { buildFinanceReport, type FinancePeriod } from '@/lib/financeLedger';

export const dynamic = 'force-dynamic';

const querySchema = z.object({
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly', 'custom']).default('monthly'),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

/**
 * GET /api/admin/finance
 * Returns the owner financial report as JSON.
 * Gated behind ADMIN role (OWNER/SUPER_ADMIN/ADMIN). VIEWER => 403.
 */
export async function GET(request: NextRequest) {
  const guard = await guardAdminRoute('ADMIN');
  if (!guard.ok) return guard.response;

  const parsed = querySchema.safeParse({
    period: request.nextUrl.searchParams.get('period') ?? undefined,
    from: request.nextUrl.searchParams.get('from') ?? undefined,
    to: request.nextUrl.searchParams.get('to') ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid query parameters' } },
      { status: 400 },
    );
  }

  try {
    const { period, from, to } = parsed.data;
    const bookings = await loadFinanceBookings(from ?? null, to ?? null);
    const report = buildFinanceReport(bookings, {
      period: period as FinancePeriod,
      fromDate: from ?? null,
      toDate: to ?? null,
    });
    return NextResponse.json({ success: true, data: report });
  } catch (error) {
    console.error('Finance report failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Finance report unavailable' } },
      { status: 500 },
    );
  }
}