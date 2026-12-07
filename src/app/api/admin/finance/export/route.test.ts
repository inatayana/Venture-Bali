import { NextResponse, NextRequest } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { loadFinanceBookings } from '@/lib/financeLoader';
import { GET } from './route';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/financeLoader', () => ({ loadFinanceBookings: jest.fn() }));
// Mock buildLedgerXlsx to avoid loading exceljs's ESM-only transitive deps in
// jsdom. buildLedgerCsv is kept real so CSV content is genuinely exercised.
jest.mock('@/lib/financeExport', () => ({
  buildLedgerCsv: jest.requireActual('@/lib/financeExport').buildLedgerCsv,
  buildLedgerXlsx: jest.fn(async () => Buffer.from([0x50, 0x4b, 0x03, 0x04])),
}));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockLoad = loadFinanceBookings as jest.MockedFunction<typeof loadFinanceBookings>;

function req(query = ''): NextRequest {
  return new NextRequest(`http://localhost/api/admin/finance/export${query}`);
}

const adminSession = {
  ok: true as const,
  session: { adminId: 'a', email: 'o@x.com', role: 'ADMIN' as const, exp: 0 },
};

describe('GET /api/admin/finance/export', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLoad.mockResolvedValue([]);
  });

  it('returns 401 when unauthenticated', async () => {
    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED' } }, { status: 401 }),
    });
    const res = await GET(req('?format=csv'));
    expect(res.status).toBe(401);
  });

  it('returns 403 for VIEWER role', async () => {
    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json({ success: false, error: { code: 'FORBIDDEN' } }, { status: 403 }),
    });
    const res = await GET(req('?format=csv'));
    expect(res.status).toBe(403);
  });

  it('returns CSV with correct content-type and disposition', async () => {
    mockGuard.mockResolvedValue(adminSession);
    const res = await GET(req('?format=csv&period=monthly'));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/csv');
    expect(res.headers.get('content-disposition')).toContain('.csv');
    const body = await res.text();
    expect(body).toContain('SUMMARY_NERACA');
  });

  it('returns XLSX with correct content-type and disposition', async () => {
    mockGuard.mockResolvedValue(adminSession);
    const res = await GET(req('?format=xlsx&period=monthly'));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    expect(res.headers.get('content-disposition')).toContain('.xlsx');
    const buf = await res.arrayBuffer();
    // XLSX is a ZIP; first bytes are "PK"
    const bytes = new Uint8Array(buf);
    expect(bytes[0]).toBe(0x50); // P
    expect(bytes[1]).toBe(0x4b); // K
  });

  it('defaults to CSV when format omitted', async () => {
    mockGuard.mockResolvedValue(adminSession);
    const res = await GET(req('?period=monthly'));
    expect(res.headers.get('content-type')).toContain('text/csv');
  });
});