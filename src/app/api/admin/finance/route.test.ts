import { NextResponse, NextRequest } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { loadFinanceBookings } from '@/lib/financeLoader';
import { GET } from './route';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/financeLoader', () => ({ loadFinanceBookings: jest.fn() }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockLoad = loadFinanceBookings as jest.MockedFunction<typeof loadFinanceBookings>;

function req(query = ''): NextRequest {
  return new NextRequest(`http://localhost/api/admin/finance${query}`);
}

describe('GET /api/admin/finance', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 401 when unauthenticated', async () => {
    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED' } },
        { status: 401 },
      ),
    });
    const res = await GET(req());
    expect(res.status).toBe(401);
    expect(mockLoad).not.toHaveBeenCalled();
  });

  it('returns 403 for VIEWER role', async () => {
    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN' } },
        { status: 403 },
      ),
    });
    const res = await GET(req());
    expect(res.status).toBe(403);
    expect(mockLoad).not.toHaveBeenCalled();
  });

  it('returns 400 for invalid period', async () => {
    mockGuard.mockResolvedValue({
      ok: true,
      session: { adminId: 'a', email: 'o@x.com', role: 'ADMIN', exp: 0 },
    });
    const res = await GET(req('?period=bogus'));
    expect(res.status).toBe(400);
  });

  it('returns aggregated report for ADMIN', async () => {
    mockGuard.mockResolvedValue({
      ok: true,
      session: { adminId: 'a', email: 'o@x.com', role: 'ADMIN', exp: 0 },
    });
    mockLoad.mockResolvedValue([
      {
        bookingCode: 'BK-1',
        bookingDate: '2026-12-06',
        productTitle: 'Tubing',
        ventureId: 'v1',
        paxCount: 2,
        adultsCount: 2,
        kidsCount: 0,
        youthCount: 0,
        fulfillmentMode: 'SELF_DRIVE',
        totalPrice: 400000,
        paymentStatus: 'PAID',
        lifecycleStatus: 'COMPLETED',
        partnerCostIdr: 100000,
        refundAmountIdr: 0,
        refundFeeIdr: 0,
        paymentGrossIdr: 400000,
      },
    ]);
    const res = await GET(req('?period=monthly'));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.totals.totalBookings).toBe(1);
    expect(json.data.totals.grossRevenueIdr).toBe(400000);
    expect(json.data.totals.netProfitIdr).toBe(286400);
  });

  it('passes from/to to loader', async () => {
    mockGuard.mockResolvedValue({
      ok: true,
      session: { adminId: 'a', email: 'o@x.com', role: 'ADMIN', exp: 0 },
    });
    mockLoad.mockResolvedValue([]);
    await GET(req('?period=custom&from=2026-01-01&to=2026-01-31'));
    expect(mockLoad).toHaveBeenCalledWith('2026-01-01', '2026-01-31');
  });
});