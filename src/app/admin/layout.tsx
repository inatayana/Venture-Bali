import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminThemeProvider } from '@/components/admin/AdminThemeProvider';
import { ADMIN_SESSION_COOKIE, verifySessionToken } from '@/lib/adminSession';
import { canAccessAdmin } from '@/lib/adminGuard';
import { BRAND_DOMAIN } from '@/lib/brand';
import { NotificationBell, NotificationProvider } from '@/components/admin/NotificationBell';

export const metadata: Metadata = {
  title: 'Operator Panel | BaliWild',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // The middleware already blocks anonymous requests, but the layout repeats
  // the check so a page can never be rendered without a valid session.
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    redirect('/admin/login');
  }

  return (
    <AdminThemeProvider>
      <NotificationProvider tenantId={BRAND_DOMAIN}>
      <div data-admin="true" className="flex min-h-screen bg-background text-foreground">
        <AdminSidebar role={session.role} email={session.email} />
        <div className="fixed right-4 top-4 z-40"><NotificationBell /></div>
        <main className="min-w-0 flex-1 p-4 pt-16 lg:p-8">
          {canAccessAdmin(session.role) ? (
            children
          ) : (
            <section
              role="alert"
              className="mx-auto max-w-xl rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center"
            >
              <h1 className="font-heading text-xl font-bold text-amber-900">Read-only access</h1>
              <p className="mt-2 text-sm text-amber-800">
                Your operator role is VIEWER. You can browse reports, but you cannot open
                pages that create, edit, or delete data. Ask an ADMIN to upgrade your role.
              </p>
            </section>
          )}
        </main>
      </div>
      </NotificationProvider>
    </AdminThemeProvider>
  );
}
