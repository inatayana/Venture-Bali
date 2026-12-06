import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { guardAdminRoute } from '@/lib/adminGuard';
import { loadFinanceBookings } from '@/lib/financeLoader';
import { buildFinanceReport, type FinancePeriod } from '@/lib/financeLedger';
import { buildLedgerCsv, buildLedgerXlsx } from '@/lib/financeExport';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const querySchema = z.object({
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly', 'custom']).default('monthly'),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  format: z.enum(['csv', 'xlsx']).default('csv'),
});

/**
 * GET /api/admin/finance/export?format=csv|xlsx&period=...&from=...&to=...
 * Downloads a clean, typed spreadsheet of the owner financial ledger.
 * Gated behind ADMIN role. VIEWER => 403.
 */
export async function GET(request: NextRequest) {
  const guard = await guardAdminRoute('ADMIN');
  if (!guard.ok) return guard.response;

  const parsed = querySchema.safeParse({
    period: request.nextUrl.searchParams.get('period') ?? undefined,
    from: request.nextUrl.searchParams.get('from') ?? undefined,
    to: request.nextUrl.searchParams.get('to') ?? undefined,
    format: request.nextUrl.searchParams.get('format') ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid query parameters' } },
      { status: 400 },
    );
  }

  try {
    const { period, from, to, format } = parsed.data;
    const bookings = await loadFinanceBookings(from ?? null, to ?? null);
    const report = buildFinanceReport(bookings, {
      period: period as FinancePeriod,
      fromDate: from ?? null,
      toDate: to ?? null,
    });

    const stamp = new Date().toISOString().slice(0, 10);

    if (format === 'xlsx') {
      const buffer = await buildLedgerXlsx(report);
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="baliwild-owner-ledger-${stamp}.xlsx"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    // CSV
    const csv = buildLedgerCsv(report);
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="baliwild-owner-ledger-${stamp}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Finance export failed:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Export unavailable' } },
      { status: 500 },
    );
  }
}