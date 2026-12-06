'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';

export interface BlogCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  categoryKey: string;
  categoryLabel: string;
  readTime: number;
  /** Pre-formatted, e.g. "5 Dec 2026". */
  dateLabel: string;
  image: string;
}

const FILTERS = [
  { key: 'all', label: 'All Guides' },
  { key: 'atv', label: 'ATV' },
  { key: 'rafting', label: 'Rafting' },
  { key: 'tubing', label: 'River Tubing' },
  { key: 'snorkeling', label: 'Snorkeling' },
  { key: 'canyoning', label: 'Canyoning' },
  { key: 'trekking', label: 'Trekking' },
  { key: 'cycling', label: 'Cycling' },
  { key: 'water', label: 'Water Sports' },
] as const;

const TRUST_ITEMS = [
  'Field-Tested by Local Guides',
  'Updated for 2026 Routes',
  'Direct BaliWild Operations',
] as const;

function CoverImage({
  src,
  alt,
  className,
  sizes,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  const remote = src.startsWith('http');
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={remote}
      className={className ?? 'object-cover'}
    />
  );
}

export function BlogIndexClient({ articles }: { articles: BlogCard[] }) {
  const [active, setActive] = useState<string>('all');
  const [query, setQuery] = useState('');

  const featured = articles.length > 0 ? articles[0] : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const categoryOk = active === 'all' || a.categoryKey === active;
      const searchOk =
        !q || `${a.title} ${a.excerpt} ${a.categoryLabel}`.toLowerCase().includes(q);
      return categoryOk && searchOk;
    });
  }, [articles, active, query]);

  const isPristine = active === 'all' && query.trim() === '';
  const showFeatured = isPristine && Boolean(featured);
  const gridArticles = showFeatured && featured
    ? filtered.filter((a) => a.id !== featured.id)
    : filtered;

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* ---------- Editorial header ---------- */}
      <section className="border-b border-border/60 bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-brand">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="font-medium text-foreground">
              Adventure Blog
            </span>
          </nav>

          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Field Notes &amp; Local Guides
          </p>

          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Bali Adventure Guides &amp; Field Notes
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Honest route tips, safety prep, and local insights written by our Ubud &amp; Gianyar
            guides.
          </p>

          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Filter + search utility bar ---------- */}
      <section className="border-b border-border/60 bg-background">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div
            role="tablist"
            aria-label="Filter guides by category"
            className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
          >
            {FILTERS.map((f) => {
              const isActive = active === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActive(f.key)}
                  className={
                    'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ' +
                    (isActive
                      ? 'bg-[#FACC15] text-[#111827]'
                      : 'border border-border/60 bg-card text-muted-foreground hover:text-foreground')
                  }
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides, rivers, safety tips..."
              aria-label="Search guides"
              className="min-h-[44px] w-full rounded-xl border border-border/60 bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
          </div>
        </div>
      </section>

      {/* ---------- Featured guide + grid ---------- */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        {showFeatured && featured && (
          <article className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border/60 bg-card lg:grid-cols-12">
            <div className="relative aspect-[16/9] lg:col-span-7">
              <CoverImage
                src={featured.image}
                alt={featured.title}
                sizes="(max-width: 1024px) 100vw, 60vw"
                priority
              />
            </div>
            <div className="flex flex-col justify-center gap-4 p-6 lg:col-span-5 lg:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <span className="rounded-full bg-[#FACC15] px-2.5 py-1 text-[#111827]">
                  Featured Guide
                </span>
                <span className="text-brand">{featured.categoryLabel}</span>
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {featured.readTime} min read
                </span>
              </div>
              <h2 className="font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                {featured.title}
              </h2>
              <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {featured.excerpt}
              </p>
              <div>
                <Link
                  href={`/blog/${featured.slug}`}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FACC15] px-5 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  Read Full Guide
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        )}

        {gridArticles.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {gridArticles.map((a) => (
              <article
                key={a.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-xl"
              >
                <Link href={`/blog/${a.slug}`} className="relative block aspect-[4/3]">
                  <CoverImage
                    src={a.image}
                    alt={a.title}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-semibold text-brand">{a.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {a.readTime} min read
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>By BaliWild Field Team</span>
                  </p>
                  <h3 className="mt-2 line-clamp-2 font-heading text-lg font-bold leading-snug text-foreground group-hover:underline group-hover:decoration-brand group-hover:decoration-2 group-hover:underline-offset-4">
                    {a.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {a.excerpt}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
                    <span className="text-muted-foreground">{a.dateLabel}</span>
                    <span className="font-bold uppercase tracking-wider text-brand">Read Guide →</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          !showFeatured && (
            <div className="py-16 text-center">
              <p className="font-heading text-xl font-bold text-foreground">No guides found</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a different category or search term.
              </p>
            </div>
          )
        )}
      </section>

      {/* ---------- Conversion bridge ---------- */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-heading text-2xl font-bold">
              Ready to turn these field notes into your real Bali adventure?
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/70">
              <MapPin className="h-4 w-4 text-brand" aria-hidden="true" />
              Licensed local guides · Instant confirmation · Free reschedule ≥24h
            </p>
          </div>
          <Link
            href="/experiences"
            className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-xl bg-[#FACC15] px-6 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Explore All Guided Adventures
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}