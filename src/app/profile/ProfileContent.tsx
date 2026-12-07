'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, ChevronRight, Heart, MessageSquareQuote, ShieldCheck, Wifi } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { CurrencySelector } from '@/components/currency/CurrencySelector';
import { LanguageSwitcher } from '@/components/locale/LanguageSwitcher';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { ProfileDashboard } from './ProfileDashboard';
import type { CustomerSessionUser } from '@/hooks/useCustomerSession';

const CONCIERGE_WHATSAPP_URL = 'https://wa.me/6285117321388';

export function ProfileContent({ initialUser }: { initialUser: CustomerSessionUser | null }) {
  const [user, setUser] = useState<CustomerSessionUser | null>(initialUser);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    // If we have initial user data from server, use it
    if (initialUser) {
      setUser(initialUser);
    } else {
      // Otherwise, check for client-side session
      checkClientSession();
    }
  }, [initialUser]);

  async function checkClientSession(): Promise<void> {
    try {
      const response = await fetch('/api/account/me');
      if (response.ok) {
        const payload = await response.json();
        if (payload.success && payload.data) {
          setUser(payload.data);
        }
      }
    } catch {
      // Ignore - remain in guest state
    }
  }

  async function signOut(): Promise<void> {
    try {
      await fetch('/api/account/logout', { method: 'POST' });
      setUser(null);
      window.location.assign('/');
    } catch {
      alert('Could not sign out. Please try again.');
    }
  }

  if (!isHydrated) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" aria-label="Loading" />
      </div>
    );
  }

  return user ? (
    <ProfileDashboard
      user={user}
      onSignOut={signOut}
      onUserUpdate={setUser}
    />
  ) : (
    <GuestHub onSignInClick={() => window.location.assign('/login?next=/profile')} />
  );
}

function GuestHub({ onSignInClick }: { onSignInClick: () => void }) {
  return (
    <>
      <section aria-labelledby="guest-hub-heading" className="space-y-6">
        <header>
          <h1 id="guest-hub-heading" className="font-heading text-3xl font-bold text-neutral-900 dark:text-white">
            Your BaliWild Profile
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Manage bookings, saved adventures, and travel preferences.
          </p>
        </header>

        {/* Account & Booking Access Card */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-white/10" aria-labelledby="access-heading">
          <h2 id="access-heading" className="font-heading text-xl font-bold text-neutral-900 dark:text-white">
            Account &amp; Booking Access
          </h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Sign in to unlock your full profile, or look up a booking as a guest.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={onSignInClick}
              className="w-full sm:w-auto bg-yellow-400 text-neutral-900 font-bold hover:bg-yellow-300 dark:bg-yellow-400 dark:text-neutral-900"
            >
              Sign In / Sign Up
            </Button>
            <Link
              href="/booking/lookup"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-6 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-white/5"
            >
              <Wifi className="h-4 w-4" aria-hidden="true" />
              Find a booking with Booking ID &amp; Email
            </Link>
          </div>
        </section>

        {/* Preferences Section */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-white/10" aria-labelledby="prefs-heading">
          <h2 id="prefs-heading" className="font-heading text-xl font-bold text-neutral-900 dark:text-white">
            Preferences
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Theme Mode
              </h3>
              <div className="mt-2"><ThemeSwitcher /></div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Language
              </h3>
              <div className="mt-2"><LanguageSwitcher /></div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Display Currency
              </h3>
              <p className="mt-1 text-xs text-neutral-600">Charged in IDR. Other currencies are approximate.</p>
              <div className="mt-2"><CurrencySelector /></div>
            </div>
          </div>
        </section>

        {/* Bali Local Concierge & Guides Section */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-white/10" aria-labelledby="concierge-heading">
          <h2 id="concierge-heading" className="font-heading text-xl font-bold text-neutral-900 dark:text-white">
            Bali Local Concierge &amp; Guides
          </h2>
          <div className="mt-4 space-y-3">
            <a
              href={CONCIERGE_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl p-3 border border-neutral-200 transition-colors hover:bg-brand/5 dark:border-white/10 dark:hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block text-sm font-semibold text-neutral-900 dark:text-white">
                  24/7 Local Concierge (WhatsApp)
                </span>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Hotel pickup &amp; trip questions — our team replies in minutes
                </span>
              </div>
              <ChevronRight className="ml-auto h-5 w-5 text-neutral-400" aria-hidden="true" />
            </a>

            <Link
              href="/why-book-direct"
              className="flex items-center gap-3 rounded-xl p-3 border border-neutral-200 transition-colors hover:bg-brand/5 dark:border-white/10 dark:hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand-ink dark:text-brand">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block text-sm font-semibold text-neutral-900 dark:text-white">
                  Why Book Direct
                </span>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Best price guarantee, free reschedule &amp; 80% refund ≥24h
                </span>
              </div>
              <ChevronRight className="ml-auto h-5 w-5 text-neutral-400" aria-hidden="true" />
            </Link>

            <Link
              href="/blog"
              className="flex items-center gap-3 rounded-xl p-3 border border-neutral-200 transition-colors hover:bg-brand/5 dark:border-white/10 dark:hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block text-sm font-semibold text-neutral-900 dark:text-white">
                  Adventure Guides
                </span>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Expert tips for ATV, rafting, tubing, trekking &amp; more
                </span>
              </div>
              <ChevronRight className="ml-auto h-5 w-5 text-neutral-400" aria-hidden="true" />
            </Link>

            <Link
              href="/about"
              className="flex items-center gap-3 rounded-xl p-3 border border-neutral-200 transition-colors hover:bg-brand/5 dark:border-white/10 dark:hover:bg-brand/5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Heart className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block text-sm font-semibold text-neutral-900 dark:text-white">
                  Our Story
                </span>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Why we started BaliWild and what drives us
                </span>
              </div>
              <ChevronRight className="ml-auto h-5 w-5 text-neutral-400" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Legal & Trust Footer Card */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-white/10" aria-labelledby="legal-heading">
          <h2 id="legal-heading" className="font-heading text-xl font-bold text-neutral-900 dark:text-white">
            Legal &amp; Trust
          </h2>
          <nav className="mt-4 space-y-2" aria-label="Legal links">
            <Link href="/terms" className="flex items-center gap-3 text-sm text-neutral-600 hover:text-brand-ink dark:text-neutral-400 dark:hover:text-white">
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              Booking Terms
            </Link>
            <Link href="/refund" className="flex items-center gap-3 text-sm text-neutral-600 hover:text-brand-ink dark:text-neutral-400 dark:hover:text-white">
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              Refund &amp; Reschedule Policy
            </Link>
            <Link href="/terms" className="flex items-center gap-3 text-sm text-neutral-600 hover:text-brand-ink dark:text-neutral-400 dark:hover:text-white">
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              Safety Waiver &amp; Insurance Info
            </Link>
            <Link href="/privacy" className="flex items-center gap-3 text-sm text-neutral-600 hover:text-brand-ink dark:text-neutral-400 dark:hover:text-white">
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              Privacy Policy
            </Link>
          </nav>
          <p className="mt-4 text-xs text-neutral-500 dark:text-neutral-400">
            Operated by PT Natayana Bali Tours
          </p>
        </section>
      </section>
    </>
  );
}