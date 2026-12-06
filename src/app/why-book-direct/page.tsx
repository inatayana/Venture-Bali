import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { BrandWordmark } from '@/components/layout/BrandWordmark';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { LocalImpactPillars } from '@/components/features/LocalImpactPillars';
import { PriceCalculator } from './PriceCalculator';
import { FAQAccordion } from './FAQAccordion';
import { WHY_BOOK_DIRECT_FAQS } from './faqs';
import { TRUST_BADGES } from '@/lib/publicFacts';
import { brandWhatsappUrl } from '@/lib/brand';
import { getBaseUrl } from '@/lib/seo';
import { getSiteReviewSummary } from '@/lib/siteReviewSummary';
import { Z_INDEX } from '@/lib/zIndex';
import { mockExperiences } from '@/data/mockExperiences';

const WHATSAPP_MESSAGE = 'Hi BaliWild, I have a question about booking direct.';

export const metadata: Metadata = {
  title: 'Why Book Direct with BaliWild? Keep 20–30% More in Bali',
  description:
    'Book direct with a Bali-owned operator. No foreign OTA commission, licensed local guides, instant confirmation and a fair refund policy.',
  alternates: {
    canonical: 'https://baliwild.com/why-book-direct',
  },
  openGraph: {
    title: 'Why Book Direct with BaliWild? Keep 20–30% More in Bali',
    description:
      'Book direct with a Bali-owned operator. No foreign OTA commission, licensed local guides, instant confirmation and a fair refund policy.',
    images: [{ url: '/og/why-book-direct.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
};

/** FAQPage schema is generated from the exact copy rendered by FAQAccordion. */
const faqSchema = {
  '@type': 'FAQPage',
  mainEntity: WHY_BOOK_DIRECT_FAQS.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export default async function WhyBookDirectPage() {
  const baseUrl = getBaseUrl();
  const reviewSummary = await getSiteReviewSummary();

  // Catalogue prices feed the calculator — never hardcoded.
  const activities = mockExperiences.map((venture) => {
    const variant =
      venture.variants.find((candidate) => /self drive/i.test(candidate.title)) ??
      venture.variants[0];
    return {
      slug: venture.slug,
      title: venture.title,
      priceIdr: venture.priceIdr,
      listPriceIdr: venture.listPriceIdr,
      priceTiers: variant?.priceTiers ?? [],
    };
  });

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Why Book Direct', item: `${baseUrl}/why-book-direct` },
    ],
  };

  return (
    <>
      <JsonLd data={[structuredData, faqSchema]} />
      <GlobalDesktopHeader />

      {/* Mobile top bar — desktop uses the shared header above. */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-neutral-200 bg-white/95 px-4 backdrop-blur dark:border-white/10 dark:bg-neutral-950/95 md:hidden">
        <Link
          href="/"
          aria-label="Back to home"
          className="-ml-2 flex h-10 w-10 items-center justify-center rounded-lg text-brand-ink hover:bg-brand/20 dark:text-white"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <span className="font-heading text-base font-bold tracking-wide">Why Book Direct</span>
        <Link
          href="/experiences"
          className="rounded-full bg-brand px-4 py-2 text-xs font-bold text-brand-ink"
        >
          Explore
        </Link>
      </div>

      <main className="min-h-screen bg-white pb-32 text-brand-ink dark:bg-neutral-950 dark:text-white md:pb-0">
        <DesktopBreadcrumb label="Why Book Direct" />

        {/* ---------- HOOK: real Bali adventure photo + high-contrast scrim ---------- */}
        <section className="relative isolate overflow-hidden bg-brand-ink py-14 text-white sm:py-16 lg:py-24">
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
          <div className="container relative z-10 mx-auto px-4">
            <div className="mx-auto max-w-3xl text-center">
              <div className="flex flex-col items-center gap-2">
                <Link href="/" className="mb-2 inline-block" aria-label="BaliWild home">
                  <BrandWordmark inverse className="text-3xl lg:text-4xl" />
                </Link>
                <p className="inline-flex rounded-full bg-brand px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-ink">
                  100% Bali-Owned &amp; Operated
                </p>
              </div>
              <h1 className="font-heading mb-4 text-3xl font-bold leading-tight lg:text-5xl">
                Own the Wild — Keep 20–30% More in Bali
              </h1>
              <p className="mx-auto mb-8 max-w-2xl text-base text-white/90 lg:text-xl">
                No foreign OTA commission. More of your rupiah stays with the team in Bali.
              </p>
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/experiences"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand px-8 py-3 text-lg font-semibold text-brand-ink transition-colors hover:bg-brand/90"
                >
                  Explore All Adventures <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link
                  href="#calculator"
                  className="min-h-[48px] rounded-xl border-2 border-brand px-8 py-3 text-lg font-semibold text-brand transition-colors hover:bg-brand/10"
                >
                  See Price Comparison
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quick section jump for mobile */}
        <nav aria-label="Jump to section" className="border-b border-neutral-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-neutral-950 md:hidden">
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { href: '#calculator', label: 'Price & Impact' },
              { href: '#impact', label: 'Local Impact' },
              { href: '#faq', label: 'FAQ' },
            ].map((pill) => (
              <a
                key={pill.href}
                href={pill.href}
                className="shrink-0 rounded-full border border-brand/50 bg-brand/10 px-3.5 py-2 text-xs font-semibold text-brand-ink dark:text-brand"
              >
                {pill.label}
              </a>
            ))}
          </div>
        </nav>

        {/* ---------- ONE interactive price & impact calculator ---------- */}
        <section className="container mx-auto px-4 py-14 lg:py-24" aria-label="Interactive price and impact calculator">
          <PriceCalculator activities={activities} basePriceIdr={activities[0]?.priceIdr ?? 0} activityName={activities[0]?.title ?? ''} />
        </section>

        {/* ---------- PROOF: what direct means ---------- */}
        <section className="container mx-auto bg-neutral-50 px-4 py-14 lg:py-24 dark:bg-neutral-900" aria-labelledby="direct-title">
          <h2 id="direct-title" className="mb-8 text-center font-heading text-2xl font-bold lg:text-3xl">
            Direct = We&apos;re Here, Not in Singapore or Amsterdam
          </h2>
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { icon: '🛡️', title: 'Safety First', desc: 'SOP + Mystery Guest + JRP Insurance on every activity' },
              { icon: '🤝', title: 'Flexible Logistics', desc: 'Self-drive / Shared / Private Transfer + TBA hotel confirmation' },
              { icon: '🚑', title: 'Emergency Support', desc: '24/7 Local Team + WhatsApp in English & Bahasa Indonesia' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow hover:shadow-lg lg:p-8 dark:border-white/10 dark:bg-neutral-950">
                <span className="mb-4 block text-4xl" aria-hidden="true">{item.icon}</span>
                <h3 className="mb-2 font-heading text-xl font-bold">{item.title}</h3>
                <p className="text-neutral-600 dark:text-neutral-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- PROOF: trust signals ---------- */}
        <section className="container mx-auto bg-neutral-50 px-4 py-14 lg:py-24 dark:bg-neutral-900" aria-labelledby="trust-title">
          <h2 id="trust-title" className="mb-8 text-center font-heading text-2xl font-bold lg:text-3xl">
            Why Travelers Trust BaliWild
          </h2>
          <div className="mx-auto max-w-3xl">
            <div className="mb-8 rounded-2xl border border-neutral-200 bg-white p-6 lg:p-8 dark:border-white/10 dark:bg-neutral-950">
              <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
                {TRUST_BADGES.map((badge) => (
                  <div key={badge.id} className="flex items-center gap-3 rounded-xl bg-neutral-50 p-3 dark:bg-white/5">
                    <span className="text-2xl" aria-hidden="true">{badge.icon}</span>
                    <span className="font-medium">{badge.label}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col items-center justify-center gap-4 text-sm text-neutral-600 sm:flex-row dark:text-neutral-300">
                {reviewSummary && reviewSummary.reviewCount > 0 && (
                  <span>
                    ⭐ {reviewSummary.averageRating.toFixed(1)}/5 from {reviewSummary.reviewCount} verified reviews
                  </span>
                )}
                <span>🛡️ Licensed operators • Safety briefings • Insurance included</span>
                <span>⚡ Instant confirmation • Free reschedule ≥24h • 80% refund ≥24h</span>
                <span>💬 WhatsApp support in English &amp; Bahasa Indonesia</span>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/experiences"
                className="min-h-[48px] rounded-xl bg-brand-ink px-8 py-3 font-semibold text-brand transition-colors hover:bg-neutral-900"
              >
                Read Verified Reviews
              </Link>
              <Link
                href="/about"
                className="min-h-[48px] rounded-xl border-2 border-brand-ink px-8 py-3 font-semibold transition-colors hover:bg-brand/10 dark:border-white dark:hover:bg-white/10"
              >
                See Safety Standards
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- MEANING: local impact ---------- */}
        <section id="impact" className="container mx-auto scroll-mt-24 px-4 py-14 lg:py-24" aria-labelledby="impact-title">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink dark:text-brand">
              Where your booking goes
            </p>
            <h2 id="impact-title" className="mt-2 font-heading text-2xl font-bold lg:text-3xl">
              Where Your Booking Goes in Bali
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              A direct booking is not only a price. It is a contract with people and places here in Bali.
            </p>
          </div>

          <div className="mx-auto max-w-5xl">
            <div className="relative mb-6 aspect-[16/7] w-full overflow-hidden rounded-2xl">
              <Image
                src="/images/bali-wild-jambe2.jpg"
                alt="Guided ATV trail ride through Bali jungle terrain"
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/85 via-brand-ink/10 to-transparent" aria-hidden="true" />
              <p className="absolute bottom-4 left-4 right-4 font-heading text-lg font-bold text-white sm:text-xl">
                Guided by locals. Confirmed in minutes.
              </p>
            </div>
            <LocalImpactPillars tone="brand" />
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="container mx-auto scroll-mt-24 bg-neutral-50 px-4 py-14 lg:py-24 dark:bg-neutral-900" aria-labelledby="faq-title">
          <h2 id="faq-title" className="mb-8 text-center font-heading text-2xl font-bold lg:text-3xl">
            Frequently Asked Questions
          </h2>
          <FAQAccordion />
        </section>

        {/* ---------- ACTION ---------- */}
        <section className="bg-brand-ink py-14 text-white lg:py-24" aria-labelledby="cta-title">
          <div className="container mx-auto px-4 text-center">
            <h2 id="cta-title" className="mb-4 font-heading text-2xl font-bold lg:text-3xl">
              Ready for Your Bali Adventure?
            </h2>
            <p className="mx-auto mb-8 max-w-xl text-white/80">
              Book direct. Keep 20–30% more in Bali. Support local.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/experiences"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand px-8 py-3 text-lg font-semibold text-brand-ink transition-colors hover:bg-brand/90"
              >
                Explore All Adventures <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a
                href={brandWhatsappUrl(WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-white px-8 py-3 text-lg font-semibold transition-colors hover:bg-white/10"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                WhatsApp Us
              </a>
            </div>
          </div>
        </section>

        {/* Sticky mobile conversion bar — bottom nav is hidden for this route. */}
        <div
          className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white/95 px-4 pt-2 backdrop-blur dark:border-white/10 dark:bg-neutral-950/95 md:hidden"
          style={{ zIndex: Z_INDEX.stickyCTA, paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}
        >
          <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-wide">
            Keep 20–30% More in Bali · Direct Bali Operator
          </p>
          <div className="flex items-center gap-2">
            <a
              href={brandWhatsappUrl(WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat the BaliWild Ubud team on WhatsApp"
              className="flex min-h-[44px] w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-300 dark:border-white/20"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </a>
            <Link
              href="/experiences"
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-brand-ink"
            >
              Explore Adventures <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
