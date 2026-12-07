import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  hasRole,
  verifySessionToken,
  type AdminRole,
  type AdminSession,
} from './adminSession';

/**
 * Shared guard for admin route handlers.
 * The middleware already blocks anonymous calls; this also enforces the role,
 * which the middleware deliberately does not do.
 */
export async function requireAdminRole(role: AdminRole = 'EDITOR'): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
  if (!session || !hasRole(session, role)) return null;
  return session;
}

export type AdminGuardResult =
  | { ok: true; session: AdminSession }
  | { ok: false; response: NextResponse };

function unauthenticated(): AdminGuardResult {
  return {
    ok: false,
    response: NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    ),
  };
}

function forbidden(): AdminGuardResult {
  return {
    ok: false,
    response: NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Insufficient operator role' } },
      { status: 403 }
    ),
  };
}

/**
 * Guard for route handlers that must STOP on failure. Unlike requireAdminRole(),
 * this returns a ready-to-return 401/403 response so no handler can accidentally
 * continue inside a try/catch (the previous bug allowed VIEWER writes).
 */
export async function guardAdminRoute(role: AdminRole = 'EDITOR'): Promise<AdminGuardResult> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return unauthenticated();

  const session = await verifySessionToken(token);
  if (!session) return unauthenticated();
  if (!hasRole(session, role)) return forbidden();

  return { ok: true, session };
}

/** Web pages require at least EDITOR; VIEWER is shown a read-only notice. */
export function canAccessAdmin(role: AdminRole): boolean {
  return hasRole({ adminId: '', email: '', role, exp: 0 }, 'EDITOR');
}
