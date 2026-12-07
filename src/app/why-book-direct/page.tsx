import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { BrandWordmark } from '@/components/layout/BrandWordmark';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { DesktopBreadcrumb } from '@/components/layout/DesktopBreadcrumb';
import { LocalImpactPillars } from '@/components/features/LocalImpactPillars';
import { MobileComparisonCards, type ComparisonCardRow } from '@/components/features/MobileComparisonCards';
import { PriceCalculator } from './PriceCalculator';
import { FAQAccordion } from './FAQAccordion';
import { WHY_BOOK_DIRECT_FAQS } from './faqs';
import { TRUST_BADGES, COMMISSION_COMPARISON } from '@/lib/publicFacts';
import { brandWhatsappUrl } from '@/lib/brand';
import { getBaseUrl } from '@/lib/seo';
import { getSiteReviewSummary } from '@/lib/siteReviewSummary';
import { Z_INDEX } from '@/lib/zIndex';
import { mockExperiences } from '@/data/mockExperiences';

const SAMPLE_SLUG = 'ubud-atv-jungle-ride';
const WHATSAPP_MESSAGE = 'Hi BaliWild, I have a question about booking direct.';

export const metadata: Metadata = {
  title: 'Why Book Direct with BaliWild? Keep 20–30% More in Bali',
  description:
    'Compare BaliWild direct prices vs GetYourGuide, Klook, Viator. No commissions. Licensed operators. Instant confirmation. Fair refund policy.',
  alternates: {
    canonical: 'https://baliwild.com/why-book-direct',
  },
  openGraph: {
    title: 'Why Book Direct with BaliWild? Keep 20–30% More in Bali',
    description:
      'Compare BaliWild direct prices vs GetYourGuide, Klook, Viator. No commissions. Licensed operators. Instant confirmation.',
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

  // Prices come from the same catalogue the seed and PDP use — never hardcoded.
  const sampleActivity =
    mockExperiences.find((venture) => venture.slug === SAMPLE_SLUG) ?? mockExperiences[0];
  // Use the self-drive "from" package bands; fall back to the first variant.
  const sampleVariant =
    sampleActivity.variants.find((variant) => /self drive/i.test(variant.title)) ??
    sampleActivity.variants[0];
  const priceTiers = sampleVariant?.priceTiers ?? [];


  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Why Book Direct', item: `${baseUrl}/why-book-direct` },
    ],
  };

  const orderedCommission = [
    ...COMMISSION_COMPARISON.filter((ota) => ota.platform === 'BaliWild (Direct)'),
    ...COMMISSION_COMPARISON.filter((ota) => ota.platform !== 'BaliWild (Direct)'),
  ];

  const commissionCards: ComparisonCardRow[] = orderedCommission.map((ota) => ({
    platform: ota.platform,
    commissionPct: ota.commissionPct,
    amountLabel: '$100',
    staysLabel: `$${100 - ota.commissionPct}`,
    gapLabel: ota.commissionPct === 0 ? '$0' : `−$${ota.commissionPct}`,
    isDirect: ota.platform === 'BaliWild (Direct)',
  }));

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

        {/* ---------- HOOK ---------- */}
        <section className="relative isolate overflow-hidden bg-brand-ink py-14 text-white sm:py-16 lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-brand/25 blur-3xl"
          />
          <div className="container relative mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <div className="flex flex-col items-center gap-2">
                <Link href="/" className="inline-block mb-2" aria-label="BaliWild home">
                  <BrandWordmark inverse className="text-3xl lg:text-4xl" />
                </Link>
                <p className="inline-flex rounded-full bg-brand px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-ink">
                  100% Bali-Owned &amp; Operated
                </p>
              </div>
              <h1 className="font-heading text-3xl font-bold mb-4 leading-tight lg:text-5xl">
                Own the Wild — Keep 20–30% More in Bali
              </h1>
              <p className="text-white/80 text-base lg:text-xl mb-8 max-w-2xl mx-auto">
                No OTA commissions. More of your rupiah stays with the team in Bali.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/experiences"
                  className="min-h-[48px] px-8 py-3 rounded-xl bg-brand text-brand-ink font-semibold text-lg hover:bg-brand/90 transition-colors inline-flex items-center gap-2"
                >
                  Explore Adventures <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link
                  href="#calculator"
                  className="min-h-[48px] px-8 py-3 rounded-xl border-2 border-brand text-brand font-semibold text-lg hover:bg-brand/10 transition-colors"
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
              { href: '#commission', label: 'Commission Split' },
              { href: '#calculator', label: 'Savings Calculator' },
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

        {/* ---------- PROOF: transparent pricing ---------- */}
        <section id="commission" className="scroll-mt-24 container mx-auto px-4 py-14 lg:py-24" aria-labelledby="commission-title">
          <h2 id="commission-title" className="font-heading text-2xl lg:text-3xl font-bold text-center mb-4">
            What You Pay vs What Stays in Bali
          </h2>
          <p className="text-center text-sm text-neutral-600 dark:text-neutral-300 mb-8 max-w-2xl mx-auto">
            Same price at the checkout. The difference is the fee taken before it reaches the local operator.
          </p>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-neutral-200 bg-white max-w-4xl mx-auto dark:border-white/10 dark:bg-neutral-900">
            <table className="w-full text-left">
              <thead className="bg-brand-ink text-brand">
                <tr>
                  <th className="px-4 py-3 font-semibold">Platform</th>
                  <th className="px-4 py-3 font-semibold text-right">Fee</th>
                  <th className="px-4 py-3 font-semibold text-right">Your $100 Booking</th>
                  <th className="px-4 py-3 font-semibold text-right">Bali Keeps</th>
                </tr>
              </thead>
              <tbody>
                {orderedCommission.map((ota) => (
                  <tr
                    key={ota.platform}
                    className={`border-t border-neutral-100 dark:border-white/10 ${
                      ota.platform === 'BaliWild (Direct)' ? 'bg-brand/10' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-neutral-900 dark:text-white">
                      {ota.platform === 'BaliWild (Direct)' && (
                        <span className="mr-2 inline-flex items-center gap-2 text-brand-ink dark:text-brand">
                          <span aria-hidden="true">🟢</span>
                          <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase text-brand-ink">
                            100% Bali-Owned
                          </span>
                        </span>
                      )}
                      {ota.platform}
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold tabular-nums ${
                      ota.commissionPct === 0 ? 'text-brand-ink dark:text-brand' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {ota.commissionPct}%
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">$100</td>
                    <td className={`px-4 py-3 text-right font-semibold tabular-nums ${
                      ota.commissionPct === 0 ? 'text-brand-ink dark:text-brand' : 'text-red-600 dark:text-red-400'
                    }`}>
                      ${100 - ota.commissionPct}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="max-w-4xl mx-auto">
            <MobileComparisonCards rows={commissionCards} />
          </div>

          <p className="text-center text-xs text-neutral-500 dark:text-neutral-400 mt-4">
            *Data: first-hand from the owner (supplier on all platforms above). Direct margin model — not a commission. No foreign OTA fee is taken from your booking.
          </p>
        </section>

        {/* ---------- PROOF: what direct means ---------- */}
        <section className="container mx-auto px-4 py-14 lg:py-24 bg-neutral-50 dark:bg-neutral-900" aria-labelledby="direct-title">
          <h2 id="direct-title" className="font-heading text-2xl lg:text-3xl font-bold text-center mb-8">
            Direct = We&apos;re Here, Not in Singapore or Amsterdam
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { icon: '🛡️', title: 'Safety First', desc: 'SOP + Mystery Guest + JRP Insurance on every activity' },
              { icon: '🤝', title: 'Flexible Logistics', desc: 'Self-drive / Shared / Private Transfer + TBA hotel confirmation' },
              { icon: '🚑', title: 'Emergency Support', desc: '24/7 Local Team + WhatsApp in English & Bahasa Indonesia' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-neutral-200 bg-white p-6 lg:p-8 transition-shadow hover:shadow-lg dark:border-white/10 dark:bg-neutral-950">
                <span className="text-4xl mb-4 block" aria-hidden="true">{item.icon}</span>
                <h3 className="font-heading text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-neutral-600 dark:text-neutral-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- PROOF: interactive calculator ---------- */}
        <section className="container mx-auto px-4 py-14 lg:py-24" aria-label="Interactive savings calculator">
          <PriceCalculator
            basePriceIdr={sampleActivity.priceIdr}
            listPriceIdr={sampleActivity.listPriceIdr}
            priceTiers={priceTiers}
            activityName={sampleActivity.title}
          />
        </section>

        {/* ---------- PROOF: trust signals ---------- */}
        <section className="container mx-auto px-4 py-14 lg:py-24 bg-neutral-50 dark:bg-neutral-900" aria-labelledby="trust-title">
          <h2 id="trust-title" className="font-heading text-2xl lg:text-3xl font-bold text-center mb-8">
            Why Travelers Trust BaliWild
          </h2>
          <div className="max-w-3xl mx-auto">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 lg:p-8 mb-8 dark:border-white/10 dark:bg-neutral-950">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {TRUST_BADGES.map((badge) => (
                  <div key={badge.id} className="flex items-center gap-3 rounded-xl bg-neutral-50 p-3 dark:bg-white/5">
                    <span className="text-2xl" aria-hidden="true">{badge.icon}</span>
                    <span className="font-medium">{badge.label}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-neutral-600 dark:text-neutral-300">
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
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/experiences"
                className="min-h-[48px] px-8 py-3 rounded-xl bg-brand-ink text-brand font-semibold hover:bg-neutral-900 transition-colors"
              >
                Read Verified Reviews
              </Link>
              <Link
                href="/about"
                className="min-h-[48px] px-8 py-3 rounded-xl border-2 border-brand-ink font-semibold hover:bg-brand/10 transition-colors dark:border-white dark:hover:bg-white/10"
              >
                See Safety Standards
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- MEANING: local impact ---------- */}
        <section id="impact" className="scroll-mt-24 container mx-auto px-4 py-14 lg:py-24" aria-labelledby="impact-title">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-ink dark:text-brand">
              Where your booking goes
            </p>
            <h2 id="impact-title" className="mt-2 font-heading text-2xl lg:text-3xl font-bold">
              Where Your Booking Goes in Bali
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              A direct booking is not only a price. It is a contract with people and places here in Bali.
            </p>
          </div>

          <div className="max-w-5xl">
            <div className="relative mb-6 h-56 overflow-hidden rounded-2xl sm:h-72 lg:h-80">
              <Image
                src="/images/bali-wild-jambe5.jpg"
                alt="Guided ATV trail ride through Bali jungle terrain"
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/80 via-transparent to-transparent" aria-hidden="true" />
              <p className="absolute bottom-4 left-4 right-4 font-heading text-lg font-bold text-white sm:text-xl">
                Guided by locals. Confirmed in minutes.
              </p>
            </div>
            <LocalImpactPillars tone="brand" />
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-24 container mx-auto px-4 py-14 lg:py-24 bg-neutral-50 dark:bg-neutral-900" aria-labelledby="faq-title">
          <h2 id="faq-title" className="font-heading text-2xl lg:text-3xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <FAQAccordion />
        </section>

        {/* ---------- ACTION ---------- */}
        <section className="bg-brand-ink text-white py-14 lg:py-24" aria-labelledby="cta-title">
          <div className="container mx-auto px-4 text-center">
            <h2 id="cta-title" className="font-heading text-2xl lg:text-3xl font-bold mb-4">
              Ready for Your Bali Adventure?
            </h2>
            <p className="text-white/80 mb-8 max-w-xl mx-auto">
              Book direct. Keep 20–30% more in Bali. Support local.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/experiences"
                className="min-h-[48px] px-8 py-3 rounded-xl bg-brand text-brand-ink font-semibold text-lg hover:bg-brand/90 transition-colors inline-flex items-center gap-2"
              >
                Explore All Adventures <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a
                href={brandWhatsappUrl(WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-8 py-3 rounded-xl border-2 border-white font-semibold text-lg hover:bg-white/10 transition-colors inline-flex items-center gap-2"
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
