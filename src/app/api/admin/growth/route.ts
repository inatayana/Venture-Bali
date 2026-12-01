import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { getGrowthMetrics } from '@/lib/growthMetrics';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  try {
    const data = await getGrowthMetrics();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Growth metrics failed:', error);
    return NextResponse.json(
      { success: false, error: 'Growth metrics unavailable' },
      { status: 500 }
    );
  }
}
