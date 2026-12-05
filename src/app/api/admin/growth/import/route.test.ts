import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { rateLimit } from '@/lib/rateLimit.distributed';
import { prisma } from '@/lib/prisma';
import { POST } from './route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/rateLimit.distributed', () => ({ rateLimit: jest.fn(), clientIp: () => '127.0.0.1' }));
jest.mock('@/lib/prisma', () => ({ prisma: { searchMetric: { upsert: jest.fn() } } }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockLimit = rateLimit as jest.MockedFunction<typeof rateLimit>;
const mockUpsert = prisma.searchMetric.upsert as jest.Mock;

const session: AdminSession = { adminId: 'a1', email: 'e@x.com', role: 'EDITOR', exp: 9999999999 };

function request(body: unknown) {
  return new Request('http://localhost/api/admin/growth/import', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
}

const valid = {
  source: 'GSC',
  rows: [{ url: 'https://baliwild.com/blog/a', date: '2026-11-01', impressions: 100, clicks: 5, ctr: 0.05, position: 12 }],
};

beforeEach(() => {
  jest.clearAllMocks();
  mockGuard.mockResolvedValue({ ok: true, session });
  mockLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0, remaining: 10 });
  mockUpsert.mockResolvedValue({ id: 'm1' });
});

describe('POST /api/admin/growth/import', () => {
  it('returns 401 for unauthenticated callers', async () => {
    mockGuard.mockResolvedValue({ ok: false, response: NextResponse.json({ success: false }, { status: 401 }) });
    expect((await POST(request(valid))).status).toBe(401);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('rejects an invalid payload', async () => {
    const response = await POST(request({ source: 'GSC', rows: [{ url: 'x', date: 'bad' }] }));
    expect(response.status).toBe(400);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('upserts each row and reports the count', async () => {
    const response = await POST(request(valid));
    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.data.imported).toBe(1);
    expect(mockUpsert).toHaveBeenCalledTimes(1);
  });
});