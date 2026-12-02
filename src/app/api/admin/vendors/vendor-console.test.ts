import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { prisma } from '@/lib/prisma';
import { POST, PATCH } from './route';
import { GET as getRelations } from './[id]/relations/route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    vendor: { create: jest.fn(), update: jest.fn(), findMany: jest.fn() },
    vendorContract: { findMany: jest.fn() },
    vendorPayout: { findMany: jest.fn() },
    vendorIncident: { findMany: jest.fn() },
    vendorPerformanceLog: { findMany: jest.fn() },
  },
}));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockCreate = prisma.vendor.create as jest.Mock;
const mockUpdate = prisma.vendor.update as jest.Mock;
const mockContracts = prisma.vendorContract.findMany as jest.Mock;
const mockPayouts = prisma.vendorPayout.findMany as jest.Mock;
const mockIncidents = prisma.vendorIncident.findMany as jest.Mock;
const mockLogs = prisma.vendorPerformanceLog.findMany as jest.Mock;

const session: AdminSession = {
  adminId: 'admin-1',
  email: 'ops@baliwild.com',
  role: 'ADMIN',
  exp: Math.floor(Date.now() / 1000) + 3600,
};

function allow() {
  mockGuard.mockResolvedValue({ ok: true, session });
}

function deny(status: 401 | 403) {
  mockGuard.mockResolvedValue({
    ok: false,
    response: NextResponse.json({ success: false }, { status }),
  });
}

function request(method: string, body: unknown, url = 'http://localhost/api/admin/vendors') {
  return new Request(url, {
    method,
    ...(method === 'GET' ? {} : { body: JSON.stringify(body) }),
    headers: { 'Content-Type': 'application/json' },
  });
}

const formPayload = {
  code: 'V-1',
  name: 'Ubud ATV Partner',
  activityType: 'ATV',
  mapsUrl: '',
  fixedFeePerPax: '150000',
  revenueSharePct: '',
  contractStartDate: '2026-01-01',
  contractEndDate: '',
  commissionType: 'FIXED',
  commissionValue: '10000',
  contactEmail: '',
};

beforeEach(() => {
  jest.clearAllMocks();
  allow();
  mockCreate.mockResolvedValue({ id: 'v-1' });
  mockUpdate.mockResolvedValue({ id: 'v-1' });
  mockContracts.mockResolvedValue([]);
  mockPayouts.mockResolvedValue([]);
  mockIncidents.mockResolvedValue([]);
  mockLogs.mockResolvedValue([]);
});

describe('vendor form payload adapter', () => {
  it('accepts string numbers, YYYY-MM-DD dates and empty strings from the admin form', async () => {
    const response = await POST(request('POST', formPayload));
    expect(response.status).toBe(200);

    const data = mockCreate.mock.calls[0][0].data;
    expect(data.fixedFeePerPax).toBe(150000);
    expect(data.revenueSharePct).toBeNull();
    expect(data.mapsUrl).toBeNull();
    expect(data.contactEmail).toBeNull();
    expect(data.contractStartDate).toBeInstanceOf(Date);
    expect(data.contractEndDate).toBeNull();
  });

  it('allows clearing a date on PATCH with an empty string', async () => {
    const response = await PATCH(request('PATCH', { id: 'v-1', contractEndDate: '' }));
    expect(response.status).toBe(200);

    const data = mockUpdate.mock.calls[0][0].data;
    expect(data.contractEndDate).toBeNull();
    expect(data.contractStartDate).toBeUndefined();
  });
});

describe('vendor relations API', () => {
  const context = { params: Promise.resolve({ id: 'v-1' }) };

  it('blocks unauthenticated and VIEWER callers', async () => {
    deny(401);
    expect((await getRelations(request('GET', {}), context)).status).toBe(401);
    deny(403);
    expect((await getRelations(request('GET', {}), context)).status).toBe(403);
    expect(mockContracts).not.toHaveBeenCalled();
  });

  it('returns the real internal tables with an open-incident count', async () => {
    mockIncidents.mockResolvedValue([{ status: 'OPEN' }, { status: 'RESOLVED' }]);
    mockContracts.mockResolvedValue([{ id: 'c-1' }]);

    const response = await getRelations(request('GET', {}), context);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.contracts).toHaveLength(1);
    expect(json.data.counts.openIncidents).toBe(1);
    expect(mockContracts).toHaveBeenCalledWith({ where: { vendorId: 'v-1' }, orderBy: { startDate: 'desc' } });
  });
});
