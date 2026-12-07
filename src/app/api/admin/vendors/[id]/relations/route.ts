import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdminRoute } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** Internal-only detail rows for a vendor. Never exposed to public APIs. */
export async function GET(_request: Request, context: RouteContext) {
  const guard = await guardAdminRoute('VIEWER');
  if (!guard.ok) return guard.response;

  const { id } = await context.params;

  try {
    const [contracts, payouts, incidents, performanceLogs] = await Promise.all([
      prisma.vendorContract.findMany({
        where: { vendorId: id },
        orderBy: { startDate: 'desc' },
      }),
      prisma.vendorPayout.findMany({
        where: { vendorId: id },
        orderBy: { periodStart: 'desc' },
        take: 50,
      }),
      prisma.vendorIncident.findMany({
        where: { vendorId: id },
        orderBy: { reportedAt: 'desc' },
        take: 50,
      }),
      prisma.vendorPerformanceLog.findMany({
        where: { vendorId: id },
        orderBy: { periodStart: 'desc' },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        contracts,
        payouts,
        incidents,
        performanceLogs,
        counts: {
          contracts: contracts.length,
          payouts: payouts.length,
          incidents: incidents.length,
          openIncidents: incidents.filter((item: { status: string }) => item.status === 'OPEN' || item.status === 'INVESTIGATING' || item.status === 'ESCALATED').length,
          performanceLogs: performanceLogs.length,
        },
      },
    });
  } catch (error) {
    console.error('Vendor relations load failed:', error);
    return NextResponse.json(
      { success: false, error: 'Could not load vendor details' },
      { status: 500 }
    );
  }
}
