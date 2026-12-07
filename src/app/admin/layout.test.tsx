import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import AdminLayout from './layout';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifySessionToken } from '@/lib/adminSession';

jest.mock('next/headers', () => ({ cookies: jest.fn() }));
jest.mock('next/navigation', () => ({ redirect: jest.fn() }));

jest.mock('@/lib/adminSession', () => {
  const actual = jest.requireActual('./../../lib/adminSession');
  return { ...actual, verifySessionToken: jest.fn() };
});

const mockCookies = cookies as unknown as jest.Mock;
const mockVerify = verifySessionToken as jest.MockedFunction<typeof verifySessionToken>;
const mockRedirect = redirect as jest.MockedFunction<typeof redirect>;

jest.mock('@/components/admin/AdminSidebar', () => ({
  AdminSidebar: () => <div />,
}));

jest.mock('@/components/admin/NotificationBell', () => ({
  NotificationProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  NotificationBell: () => <div />,
}));

jest.mock('@/components/admin/AdminThemeProvider', () => ({
  AdminThemeProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

function withRole(role?: 'VIEWER' | 'EDITOR' | 'ADMIN' | 'SUPER_ADMIN') {
  mockCookies.mockResolvedValue({
    get: () => (role ? { name: 'vb_admin_session', value: 'token' } : undefined),
  } as unknown as Awaited<ReturnType<typeof cookies>>);
  mockVerify.mockResolvedValue(
    role
      ? { adminId: 'a-1', email: 'ops@baliwild.com', role, exp: Math.floor(Date.now() / 1000) + 3600 }
      : null
  );
}

beforeEach(() => {
  mockCookies.mockReset();
  mockVerify.mockReset();
  mockRedirect.mockReset();
});

describe('AdminLayout role gate', () => {
  it('redirects unauthenticated visitors to login', async () => {
    withRole(undefined);
    mockRedirect.mockImplementation(() => {
      throw new Error('NEXT_REDIRECT');
    });

    await expect(AdminLayout({ children: <p>secret</p> })).rejects.toThrow('NEXT_REDIRECT');
    expect(mockRedirect).toHaveBeenCalledWith('/admin/login');
  });

  it('blocks VIEWER from all admin pages with a read-only notice', async () => {
    withRole('VIEWER');
    render(await AdminLayout({ children: <p>mutating form</p> }));

    expect(screen.getByRole('alert')).toHaveTextContent('Read-only access');
    expect(screen.queryByText('mutating form')).not.toBeInTheDocument();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it.each(['EDITOR', 'ADMIN', 'SUPER_ADMIN'] as const)(
    'allows %s to render the requested page',
    async (role) => {
      withRole(role);
      render(await AdminLayout({ children: <p>allowed content</p> }));
      expect(screen.getByText('allowed content')).toBeInTheDocument();
    }
  );
});
