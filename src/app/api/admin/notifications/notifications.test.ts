import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { pushAdminNotification } from '@/lib/adminNotifications';
import { GET, PATCH } from './route';
import { DELETE } from './[id]/route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const session: AdminSession = {
  adminId: 'admin-1',
  email: 'ops@baliwild.com',
  role: 'ADMIN',
  exp: Math.floor(Date.now() / 1000) + 3600,
};

function allow() {
  mockGuard.mockResolvedValue({ ok: true, session });
}

function deny(code: 'UNAUTHORIZED' | 'FORBIDDEN', status: 401 | 403) {
  mockGuard.mockResolvedValue({
    ok: false,
    response: NextResponse.json({ success: false, error: { code } }, { status }),
  });
}

function request(method: string, url: string, body?: unknown) {
  return new Request(url, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    headers: { 'Content-Type': 'application/json' },
  });
}

const scope = 'notifications-test';
const listUrl = `http://localhost/api/admin/notifications?tenantId=${scope}`;

beforeEach(() => {
  jest.clearAllMocks();
  allow();
});

describe('notification API', () => {
  it('blocks unauthenticated and VIEWER callers', async () => {
    deny('UNAUTHORIZED', 401);
    expect((await GET(request('GET', listUrl))).status).toBe(401);
    deny('FORBIDDEN', 403);
    expect((await GET(request('GET', listUrl))).status).toBe(403);
    expect((await PATCH(request('PATCH', listUrl, { all: true }))).status).toBe(403);
  });

  it('lists and mutates notifications for the requested scope', async () => {
    pushAdminNotification(scope, {
      id: 'n-1',
      type: 'booking',
      title: 'New booking',
      message: 'ATV booking received',
      read: false,
      createdAt: '2026-12-03T00:00:00.000Z',
    });

    const listed = await (await GET(request('GET', listUrl))).json();
    expect(listed.success).toBe(true);
    expect(listed.data).toHaveLength(1);

    const patched = await (
      await PATCH(request('PATCH', listUrl, { id: 'n-1' }))
    ).json();
    expect(patched.data.updated).toBe(1);

    const deleted = await DELETE(
      request('DELETE', `http://localhost/api/admin/notifications/n-1?tenantId=${scope}`),
      { params: Promise.resolve({ id: 'n-1' }) }
    );
    expect(deleted.status).toBe(200);
  });

  it('rejects a read request without id or all', async () => {
    const response = await PATCH(request('PATCH', listUrl, {}));
    expect(response.status).toBe(400);
  });
});
