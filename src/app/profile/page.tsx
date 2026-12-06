import type { Metadata } from 'next';
import { getCustomerSession } from '@/lib/customerGuard';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { ProfileContent } from './ProfileContent';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Profile | BaliWild',
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const user = await getCustomerSession();

  return (
    <main className="min-h-screen bg-white pb-24 dark:bg-neutral-950 md:pb-12">
      <GlobalDesktopHeader />
      <DesktopBreadcrumb label="Profile" />
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <ProfileContent initialUser={user} />
      </div>
    </main>
  );
}