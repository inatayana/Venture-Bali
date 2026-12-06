'use client';

import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Compass,
  FileCheck2,
  Leaf,
  MessageCircle,
  ShieldCheck,
  Sparkles,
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

const proofItems = [
  { titleKey: 'proof1', descKey: 'proof1Desc' },
  { titleKey: 'proof2', descKey: 'proof2Desc' },
  { titleKey: 'proof3', descKey: 'proof3Desc' },
] as const;

const originPillars = [
  { icon: Users, titleKey: 'originH1', descKey: 'originH1Desc' },
  { icon: Users, titleKey: 'originH2', descKey: 'originH2Desc' },
  { icon: MessageCircle, titleKey: 'originH3', descKey: 'originH3Desc' },
] as const;

/** Turns the support e-mail (or a `{email}` token) into a clickable mailto link. */
function withSupportLink(text: string) {
  const normalized = text.split('{email}').join(BRAND_EMAIL_SUPPORT);
  const parts = normalized.split(BRAND_EMAIL_SUPPORT);
  if (parts.length === 1) return normalized;
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && (
        <a
          href={`mailto:${BRAND_EMAIL_SUPPORT}`}
          className="underline underline-offset-2 transition-colors hover:text-brand"
        >
          {BRAND_EMAIL_SUPPORT}
        </a>
      )}
    </Fragment>
  ));
}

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
      <main className="min-h-screen bg-background text-foreground">
        <DesktopBreadcrumb label={copy('navAbout')} />

        {/* ---------- HERO: real Bali photo + directional high-contrast scrim ---------- */}
        <section className="relative isolate overflow-hidden bg-brand-ink text-white">
          <Image
            src="/images/hero-bali.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          {/* Strong left-to-right scrim keeps white/yellow text razor-sharp in both themes */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 bg-gradient-to-r from-black/95 via-black/80 to-black/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 z-0 h-32 bg-gradient-to-t from-brand-ink/90 to-transparent"
          />

          <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
            <div className="max-w-4xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                {copy('eyebrow')}
              </p>

              <h1 className="mt-5 font-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {copy('heroTitle')}
              </h1>

              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
                {copy('heroSubtitle')}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
                <Link
                  href={copy('primaryCtaHref')}
                  className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-xl bg-[#FACC15] px-6 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {copy('primaryCta')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="#origin-story"
                  className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-xl border-2 border-white/40 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {copy('secondaryCta')}
                </Link>
              </div>

              {/* 3-Item Proof Strip */}
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {proofItems.map(({ titleKey, descKey }) => (
                  <article
                    key={titleKey}
                    className="flex flex-col items-center rounded-xl border border-white/10 bg-white/5 p-4 text-center"
                  >
                    <p className="font-heading text-base font-bold text-brand sm:text-lg">
                      {copy(titleKey)}
                    </p>
                    <p className="mt-1 text-xs text-white/75">{copy(descKey)}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- ORIGIN STORY: welcoming you like family ---------- */}
        <section
          id="origin-story"
          className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Left: warm human photo */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/60">
              <Image
                src="/images/bali-wild-jambe2.jpg"
                alt={copy('originPhotoAlt')}
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover"
                unoptimized
              />
            </div>

            {/* Right: origin & family-hospitality narrative */}
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {copy('originEyebrow')}
              </p>

              <h2 className="mt-4 font-heading text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
                {copy('originTitle')}
              </h2>

              <div className="mt-6 space-y-4 text-base leading-relaxed text-neutral-600 dark:text-gray-300">
                <p>{copy('originP1')}</p>
                <p>{copy('originP2')}</p>
              </div>

              {/* 3 warm trust pillars */}
              <div className="mt-8 space-y-3">
                {originPillars.map(({ icon: Icon, titleKey, descKey }) => (
                  <article
                    key={titleKey}
                    className="flex items-start gap-3 rounded-xl border border-brand/20 bg-brand/10 px-4 py-3"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-brand">{copy(titleKey)}</p>
                      <p className="text-xs text-neutral-600 dark:text-gray-400">{copy(descKey)}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- STORY & CULTURAL HERITAGE ---------- */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
              {copy('storyEyebrow')}
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
              {copy('storyTitle')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-gray-300">
              {copy('storyBody')}
            </p>
          </div>
        </section>

        {/* ---------- THREE COMMITMENTS ---------- */}
        <section className="border-y border-border/60 bg-card py-12 lg:py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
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
                  className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-brand-ink">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-foreground">{copy(titleKey)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-gray-300">{copy(bodyKey)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- LICENSED OPERATIONS & SAFETY CREDENTIALS ---------- */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
              {copy('credentialsEyebrow')}
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
              {copy('credentialsTitle')}
            </h2>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/60">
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
                <div
                  key={titleKey}
                  className="flex gap-3 rounded-2xl border border-border/60 bg-card p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand-ink dark:text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-bold text-foreground">{copy(titleKey)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-gray-300">{copy(bodyKey)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- BOOK DIRECT VS. THIRD-PARTY RESELLERS ---------- */}
        <section className="border-y border-border/60 bg-card py-12 lg:py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
                {copy('compareEyebrow')}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
                {copy('compareTitle')}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {comparisons.map(({ aspectKey, directKey, otaKey }) => (
                <article
                  key={aspectKey}
                  className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
                >
                  <h3 className="font-heading text-lg font-bold text-foreground">{copy(aspectKey)}</h3>
                  <div className="mt-4 space-y-3">
                    {/* Direct — crisp yellow left accent */}
                    <div className="rounded-xl border-l-2 border-[#FACC15] bg-[#FACC15]/10 p-3 dark:bg-[#FACC15]/10">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {copy('directLabel')}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-foreground dark:text-gray-200">
                        {withSupportLink(copy(directKey))}
                      </p>
                    </div>
                    {/* Third-party — recessed surface */}
                    <div className="rounded-xl border border-border/60 bg-neutral-100 p-3 dark:bg-[#121419]">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-300">
                        <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {copy('otaLabel')}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-gray-400 dark:text-gray-300">
                        {copy(otaKey)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/why-book-direct"
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-brand underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-ink dark:hover:text-white"
              >
                {copy('priceBreakdownLink')}
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-heading text-2xl font-bold">{copy('ctaTitle')}</h2>
              <p className="mt-1 max-w-2xl text-sm text-white/75">{copy('ctaBody')}</p>
            </div>
            <Link
              href="/experiences"
              className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-xl bg-[#FACC15] px-6 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {copy('ctaButton')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <p className="mt-4 text-center text-xs text-neutral-500 dark:text-gray-400">
            {withSupportLink(copy('ctaQuestion'))}
            <MessageCircle className="ml-1 inline h-3.5 w-3.5" aria-hidden="true" />
          </p>
        </section>
      </main>
    </>
  );
}