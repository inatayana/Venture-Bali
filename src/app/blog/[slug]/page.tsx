import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowRight, Star } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { JsonLd } from '@/components/seo/JsonLd';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { generateArticleStructuredData, getBaseUrl } from '@/lib/seo';
import { formatPrice } from '@/lib/i18n';
import { toVentureItem, ventureWithRelations } from '@/lib/ventureMapper';
import type { VentureItem } from '@/types/venture';
import {
  categoryFromArticle,
  coverForCategory,
  filterActiveProducts,
  readingTimeMinutes,
} from '@/lib/blogProducts';

interface Article {
  id: string;
  slug: string;
  title: { en?: string; id?: string } | string;
  content: string;
  metaDesc: { en?: string; id?: string } | string;
  keywords: string[];
  tags: string[];
  publishedAt: Date | null;
  aiGenerated: boolean;
  createdAt: Date;
  updatedAt: Date;
  ventureId: string | null;
  venture?: { id: string; slug: string; title: string; category?: string | null } | null;
}

function readText(value: { en?: string; id?: string } | string | null | undefined): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.en ?? value.id ?? '';
}

async function getArticle(slug: string): Promise<Article | null> {
  try {
    const article = await prisma.article.findUnique({
      where: { slug },
      include: { venture: { select: { id: true, slug: true, title: true, category: true } } },
    });
    return article as Article | null;
  } catch (error) {
    console.error('Failed to load article:', error);
    return null;
  }
}

/** Resolve up to 3 active, bookable products related to the article. */
async function getRelatedProducts(article: Article): Promise<VentureItem[]> {
  try {
    const rows = await prisma.venture.findMany({
      include: ventureWithRelations(),
      take: 40,
    });
    const active = filterActiveProducts(rows.map(toVentureItem));
    if (active.length === 0) return [];

    if (article.ventureId) {
      const linked = active.find((v) => v.id === article.ventureId);
      if (linked) return [linked, ...active.filter((v) => v.id !== linked.id)].slice(0, 3);
    }
    const category = categoryFromArticle(article);
    if (category) {
      const inCategory = active.filter((v) => v.category === category);
      if (inCategory.length > 0) return inCategory.slice(0, 3);
    }
    return active.slice(0, 3);
  } catch (error) {
    console.error('Failed to load related products:', error);
    return [];
  }
}

function toHtml(content: string): string {
  return content
    .replace(/^### (.+)$/gm, '<h3 class="font-heading text-xl font-bold text-foreground mt-6 mb-3">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="font-heading text-2xl font-bold text-foreground mt-8 mb-4">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="font-heading text-3xl font-bold text-foreground mb-4">$1</h1>')
    .replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-brand pl-4 italic text-muted-foreground my-4">$1</blockquote>')
    .replace(/^[-*] (.+)$/gm, '<li class="text-muted-foreground leading-relaxed">$1</li>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p class="text-muted-foreground leading-relaxed mb-4">')
    .replace(/^(?!<h[123]|<p|<li|<blockquote)(.+)$/gm, '<p class="text-muted-foreground leading-relaxed mb-4">$1</p>')
    .replace(/<\/p><p class="text-muted-foreground leading-relaxed mb-4">/g, '</p>\n<p class="text-muted-foreground leading-relaxed mb-4">');
}

function BookableCard({ product }: { product: VentureItem }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <Image
          src={coverForCategory(product.category)}
          alt={product.title}
          fill
          sizes="(max-width: 1024px) 100vw, 35vw"
          className="object-cover"
        />
      </div>
      <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-[#FACC15]">
        {product.category}
      </p>
      <h3 className="mt-1 line-clamp-2 font-heading text-lg font-bold text-foreground">{product.title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        {product.location} · {product.durationHours}h
      </p>
      {product.reviewCount > 0 && (
        <p className="mt-1 flex items-center gap-1 text-xs text-foreground">
          <Star className="h-3.5 w-3.5 fill-brand text-brand-ink dark:text-brand" aria-hidden="true" />
          <span className="font-semibold">{product.rating.toFixed(1)}</span>
          <span className="text-muted-foreground">({product.reviewCount})</span>
        </p>
      )}
      <p className="mt-2 text-sm font-bold text-foreground">
        From {formatPrice(product.priceIdr, 'IDR', 'en')}{' '}
        <span className="text-xs font-normal text-muted-foreground">/ guest</span>
      </p>
      <Link
        href={`/experiences/${product.id}/${product.slug}`}
        className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#FACC15] px-4 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EAB308]"
      >
        View Experience &amp; Book
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article || !article.publishedAt) {
    return { title: 'Article Not Found | BaliWild', description: 'The requested article could not be found.' };
  }

  const title = readText(article.title);
  const description = readText(article.metaDesc);
  const baseUrl = getBaseUrl();
  const suffix = ' | BaliWild Blog';
  const metaTitle = title.length + suffix.length <= 60 ? `${title}${suffix}` : title;
  const metaDescription = description.length > 155 ? `${description.slice(0, 152).trimEnd()}...` : description;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: `${baseUrl}/blog/${article.slug}` },
    openGraph: {
      title,
      description: metaDescription,
      url: `${baseUrl}/blog/${article.slug}`,
      siteName: 'BaliWild',
      type: 'article',
      publishedTime: article.publishedAt.toISOString(),
      tags: article.tags,
    },
    twitter: { card: 'summary_large_image', title, description: metaDescription },
    robots: { index: true, follow: true },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article || !article.publishedAt) {
    notFound();
  }

  const title = readText(article.title);
  const description = readText(article.metaDesc);
  const related = await getRelatedProducts(article);
  const primary = related[0];
  const category = categoryFromArticle(article);
  const heroImage = primary ? coverForCategory(primary.category) : coverForCategory(category);
  const minutes = readingTimeMinutes(article.content);

  const htmlContent = toHtml(article.content);

  const structuredData = generateArticleStructuredData(
    {
      slug: article.slug,
      title,
      description,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      keywords: article.keywords,
      tags: article.tags,
    },
    getBaseUrl()
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd data={structuredData} />
      <GlobalDesktopHeader />

      {/* Editorial header */}
      <section className="border-b border-border/60 bg-card">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6">
          <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className="hover:text-brand">Blog</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{title}</span>
          </nav>
          <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-[#FACC15]">BaliWild field notes</span>
            <time dateTime={article.publishedAt.toISOString()}>
              {new Date(article.publishedAt).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[65fr_35fr] lg:items-start">
          {/* Article body */}
          <article className="min-w-0">
            <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-2xl border border-border/60">
              <Image src={heroImage} alt={title} fill sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" />
            </div>

            <div
              className="prose prose-neutral max-w-none"
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />

            {/* Mobile inline bookable card (mid-article) */}
            {primary && (
              <div className="mt-8 lg:hidden">
                <BookableCard product={primary} />
              </div>
            )}

            {/* Related adventures */}
            {related.length > 0 && (
              <section className="mt-10">
                <h2 className="font-heading text-xl font-bold text-foreground">Related Adventures You Can Book</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {related.map((product) => (
                    <Link
                      key={product.id}
                      href={`/experiences/${product.id}/${product.slug}`}
                      className="group block overflow-hidden rounded-xl border border-border/60 bg-card"
                    >
                      <div className="relative aspect-[4/3]">
                        <Image
                          src={coverForCategory(product.category)}
                          alt={product.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3">
                        <p className="line-clamp-2 text-sm font-semibold text-foreground group-hover:text-brand">{product.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">From {formatPrice(product.priceIdr, 'IDR', 'en')}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <div className="mt-8">
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand underline underline-offset-4"
              >
                ← Back to all field notes
              </Link>
            </div>
          </article>

          {/* Desktop sticky bookable card */}
          {primary && (
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <BookableCard product={primary} />
              </div>
            </aside>
          )}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}