'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Compass,
  FileCheck2,
  HeartHandshake,
  Leaf,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { useLocale } from '@/components/locale/LocaleProvider';
import { BRAND_EMAIL_SUPPORT } from '@/lib/brand';

const commitments = [
  { icon: Users, titleKey: 'c1Title', bodyKey: 'c1Body' },
  { icon: ShieldCheck, titleKey: 'c2Title', bodyKey: 'c2Body' },
  { icon: Leaf, titleKey: 'c3Title', bodyKey: 'c3Body' },
] as const;

const credentials = [
  { icon: FileCheck2, titleKey: 'cred1Title', bodyKey: 'cred1Body' },
  { icon: Truck, titleKey: 'cred2Title', bodyKey: 'cred2Body' },
  { icon: Compass, titleKey: 'cred3Title', bodyKey: 'cred3Body' },
] as const;

const comparisons = [
  { aspectKey: 'compare1Aspect', directKey: 'compare1Direct', otaKey: 'compare1Ota' },
  { aspectKey: 'compare2Aspect', directKey: 'compare2Direct', otaKey: 'compare2Ota' },
  { aspectKey: 'compare3Aspect', directKey: 'compare3Direct', otaKey: 'compare3Ota' },
] as const;

/**
 * /about content. Every visible string comes from the `about` i18n namespace,
 * with English as the strict default and a complete Indonesian equivalent.
 */
export function AboutContent() {
  const { t } = useLocale();
  const copy = (key: string) => t('about', key);

  return (
    <>
      <GlobalDesktopHeader />
      <main className="min-h-screen bg-neutral-50 text-foreground dark:bg-neutral-950">
        <DesktopBreadcrumb label={copy('navAbout')} />

        {/* ---------- HERO: real Bali photo + high-contrast scrim ---------- */}
        <section className="relative isolate overflow-hidden bg-brand-ink text-white dark:bg-neutral-900">
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: 'url("/images/hero-bali.jpg")',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <div aria-hidden="true" className="absolute inset-0 z-0 bg-black/75" />

          <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-10">
            <div className="max-w-4xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                {copy('eyebrow')}
              </p>

              <h1 className="mt-5 font-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {copy('heroTitle1')}{' '}
                <span className="mt-1 block text-brand">{copy('heroTitle2')}</span>
              </h1>

              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
                {copy('heroSubtitle')}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {copy('location')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HeartHandshake className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {copy('ownership')}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- STORY & CULTURAL HERITAGE ---------- */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink dark:text-brand">
              {copy('storyEyebrow')}
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
              {copy('storyTitle')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-300">
              {copy('storyBody')}
            </p>
          </div>
        </section>

        {/* ---------- THREE COMMITMENTS ---------- */}
        <section className="border-y border-neutral-200 bg-white py-12 dark:border-white/10 dark:bg-neutral-900 lg:py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink dark:text-brand">
                {copy('commitmentsEyebrow')}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
                {copy('commitmentsTitle')}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {commitments.map(({ icon: Icon, titleKey, bodyKey }) => (
                <article
                  key={titleKey}
                  className="rounded-2xl border border-neutral-200 bg-card p-5 shadow-sm dark:border-white/10"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-brand-ink">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-foreground">{copy(titleKey)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy(bodyKey)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- LICENSED OPERATIONS & SAFETY CREDENTIALS ---------- */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink dark:text-brand">
              {copy('credentialsEyebrow')}
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
              {copy('credentialsTitle')}
            </h2>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <Image
                src="/images/bali-wild-jambe2.jpg"
                alt={copy('credImageAlt')}
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover"
                unoptimized
              />
            </div>

            <div className="space-y-5">
              {credentials.map(({ icon: Icon, titleKey, bodyKey }) => (
                <div key={titleKey} className="flex gap-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand-ink dark:text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-bold text-foreground">{copy(titleKey)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{copy(bodyKey)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- BOOK DIRECT VS. THIRD-PARTY RESELLERS ---------- */}
        <section className="border-y border-neutral-200 bg-white py-12 dark:border-white/10 dark:bg-neutral-900 lg:py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink dark:text-brand">
                {copy('compareEyebrow')}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
                {copy('compareTitle')}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {comparisons.map(({ aspectKey, directKey, otaKey }) => (
                <article key={aspectKey} className="rounded-2xl border border-neutral-200 p-5 dark:border-white/10">
                  <h3 className="font-heading text-lg font-bold">{copy(aspectKey)}</h3>
                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl bg-brand/10 p-3">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-ink dark:text-brand">
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {copy('directLabel')}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed">{copy(directKey)}</p>
                    </div>
                    <div className="rounded-xl bg-neutral-100 p-3 dark:bg-white/5">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {copy('otaLabel')}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{copy(otaKey)}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/why-book-direct"
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-brand-ink underline decoration-brand decoration-2 underline-offset-4 hover:text-brand dark:text-brand"
              >
                {copy('priceBreakdownLink')}
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-ink p-6 text-white sm:flex-row sm:items-center sm:p-8 dark:bg-neutral-900">
            <div>
              <h2 className="font-heading text-2xl font-bold">{copy('ctaTitle')}</h2>
              <p className="mt-1 max-w-2xl text-sm text-white/70">{copy('ctaBody')}</p>
            </div>
            <Link
              href="/experiences"
              className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-brand-ink transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {copy('ctaButton')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <p className="mt-4 text-center text-xs text-neutral-500 dark:text-neutral-400">
            {copy('ctaQuestion').replace('{email}', BRAND_EMAIL_SUPPORT)}
            <MessageCircle className="ml-1 inline h-3.5 w-3.5" aria-hidden="true" />
          </p>
        </section>
      </main>
    </>
  );
}
