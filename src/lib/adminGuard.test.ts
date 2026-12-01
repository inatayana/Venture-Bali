import { cookies } from 'next/headers';
import { canAccessAdmin, guardAdminRoute } from './adminGuard';
import { verifySessionToken } from './adminSession';

jest.mock('next/headers', () => ({ cookies: jest.fn() }));

jest.mock('./adminSession', () => {
  const actual = jest.requireActual('./adminSession');
  return { ...actual, verifySessionToken: jest.fn() };
});

const mockCookies = cookies as unknown as jest.Mock;
const mockVerify = verifySessionToken as jest.MockedFunction<typeof verifySessionToken>;

function withCookie(value?: string) {
  mockCookies.mockResolvedValue({
    get: () => (value ? { name: 'vb_admin_session', value } : undefined),
  } as unknown as Awaited<ReturnType<typeof cookies>>);
}

beforeEach(() => {
  mockCookies.mockReset();
  mockVerify.mockReset();
});

describe('guardAdminRoute', () => {
  it('returns 401 when no admin cookie is present', async () => {
    withCookie(undefined);

    const result = await guardAdminRoute('EDITOR');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
      expect(await result.response.json()).toMatchObject({
        success: false,
        error: { code: 'UNAUTHORIZED' },
      });
    }
    expect(mockVerify).not.toHaveBeenCalled();
  });

  it('returns 401 when the token is invalid or expired', async () => {
    withCookie('tampered-token');
    mockVerify.mockResolvedValue(null);

    const result = await guardAdminRoute('EDITOR');

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
  });

  it('returns 403 when a VIEWER requests an EDITOR-only route', async () => {
    withCookie('viewer-token');
    mockVerify.mockResolvedValue({
      adminId: 'viewer-1',
      email: 'viewer@baliwild.com',
      role: 'VIEWER',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    const result = await guardAdminRoute('EDITOR');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(403);
      expect(await result.response.json()).toMatchObject({
        success: false,
        error: { code: 'FORBIDDEN' },
      });
    }
  });

  it.each(['EDITOR', 'ADMIN', 'SUPER_ADMIN'] as const)(
    'allows %s for an EDITOR-level route',
    async (role) => {
      withCookie('token');
      const session = {
        adminId: 'admin-1',
        email: 'ops@baliwild.com',
        role,
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
      mockVerify.mockResolvedValue(session);

      const result = await guardAdminRoute('EDITOR');

      expect(result.ok).toBe(true);
      if (result.ok) expect(result.session).toEqual(session);
    }
  );

  it.each(['ADMIN', 'SUPER_ADMIN'] as const)(
    'allows %s for an ADMIN-only route (e.g. vendor delete)',
    async (role) => {
      withCookie('token');
      mockVerify.mockResolvedValue({
        adminId: 'admin-1',
        email: 'ops@baliwild.com',
        role,
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      expect((await guardAdminRoute('ADMIN')).ok).toBe(true);
    }
  );
});

describe('canAccessAdmin', () => {
  it('blocks VIEWER and allows EDITOR and above', () => {
    expect(canAccessAdmin('VIEWER')).toBe(false);
    expect(canAccessAdmin('EDITOR')).toBe(true);
    expect(canAccessAdmin('ADMIN')).toBe(true);
    expect(canAccessAdmin('SUPER_ADMIN')).toBe(true);
  });
});
