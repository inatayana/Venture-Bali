import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { GET } from './export/route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const session: AdminSession = {
  adminId: 'admin-1',
  email: 'ops@baliwild.com',
  role: 'EDITOR',
  exp: Math.floor(Date.now() / 1000) + 3600,
};

describe('venture CSV export', () => {
  it('returns 401/403 for unauthenticated and VIEWER callers', async () => {
    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json({ success: false }, { status: 401 }),
    });
    expect((await GET()).status).toBe(401);

    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json({ success: false }, { status: 403 }),
    });
    expect((await GET()).status).toBe(403);
  });

  it('returns a CSV attachment with catalogue rows', async () => {
    mockGuard.mockResolvedValue({ ok: true, session });

    const response = await GET();
    const text = await response.text();

    expect(response.headers.get('content-type')).toContain('text/csv');
    expect(response.headers.get('content-disposition')).toContain('baliwild-ventures.csv');
    expect(text).toContain('Slug');
    expect(text).toContain('ubud-atv-jungle-ride');
  });
});
