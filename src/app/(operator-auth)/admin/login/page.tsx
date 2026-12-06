import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { BaliWildLogo } from '@/components/brand/BaliWildLogo';
import { ADMIN_SESSION_COOKIE, verifySessionToken } from '@/lib/adminSession';

export const metadata: Metadata = {
  title: 'Operator Sign In | BaliWild',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

/**
 * The sign-in page lives in its own route-group branch so it does NOT inherit
 * `app/admin/layout.tsx` — that layout redirects unauthenticated visitors to
 * this very page, which used to create an infinite redirect loop.
 *
 * Uses the locked dual-theme tokens + <BaliWildLogo /> so it stays consistent
 * with the guest site in both Light and Dark modes.
 */
export default async function AdminLoginPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (session) {
    redirect('/admin');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F7F7] px-4 text-[#111827] dark:bg-[#0F1115] dark:text-white">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <BaliWildLogo size="lg" />
          <p className="mt-2 font-heading text-xs font-bold uppercase tracking-[0.18em] text-brand-ink dark:text-brand">
            Own the wild.
          </p>
          <p className="mt-1 text-sm text-neutral-500 dark:text-white/50">Operator Panel</p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-6 text-[#111827] shadow-xl dark:border-[#2E3440] dark:bg-[#181B20] dark:text-[#F9FAFB]">
          <AdminLoginForm />
        </div>

        <p className="mt-4 text-center text-xs text-neutral-500 dark:text-white/40">
          Access is restricted to authorised operators.
        </p>
      </div>
    </main>
  );
}