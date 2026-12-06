import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { GlobalDesktopHeader } from '@/components/layout/GlobalDesktopHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { categoryFromArticle, coverForCategory } from '@/lib/blogProducts';

export const metadata: Metadata = {
  title: 'Adventure Blog | BaliWild',
  description: 'Guides, tips and stories about adventure activities in Bali.',
};

export const revalidate = 60;

interface ArticleListItem {
  id: string;
  slug: string;
  title: { en?: string; id?: string } | string;
  metaDesc: { en?: string; id?: string } | string;
  tags: string[];
  publishedAt: Date | null;
  createdAt: Date;
}

function readText(value: { en?: string; id?: string } | string | null | undefined): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.en ?? value.id ?? '';
}

async function getArticles(): Promise<ArticleListItem[]> {
  try {
    const articles = await prisma.article.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        metaDesc: true,
        tags: true,
        publishedAt: true,
        createdAt: true,
      },
    });
    return articles as ArticleListItem[];
  } catch (error) {
    console.error('Failed to load articles:', error);
    return [];
  }
}

export default async function BlogPage() {
  const articles = await getArticles();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <GlobalDesktopHeader />

      {/* Compact editorial header */}
      <section className="border-b border-border/60 bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-amber-700 dark:text-[#FACC15]">
            Field notes
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Adventure Blog
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Guides, tips, and stories for people who would rather be outside. Own the wild.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        {articles.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-heading text-xl font-bold text-foreground">No field notes yet</p>
            <p className="mt-2 text-sm text-muted-foreground">New Bali adventure guides are on the way.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => {
              const category = categoryFromArticle({ slug: article.slug, tags: article.tags });
              return (
                <article
                  key={article.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-xl"
                >
                  <Link href={`/blog/${article.slug}`} className="relative block aspect-[4/3]">
                    <Image
                      src={coverForCategory(category)}
                      alt={readText(article.title)}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-[#FACC15]">
                      {category ?? 'Field Notes'}
                    </p>
                    <h2 className="mt-1 line-clamp-2 font-heading text-lg font-bold text-foreground group-hover:underline group-hover:decoration-brand group-hover:decoration-2 group-hover:underline-offset-4">
                      {readText(article.title)}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {readText(article.metaDesc)}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
                      <span className="text-muted-foreground">
                        {article.publishedAt &&
                          new Date(article.publishedAt).toLocaleDateString('en-GB', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                      </span>
                      <span className="flex items-center gap-3">
                        {category && (
                          <Link
                            href={`/experiences?q=${encodeURIComponent(category)}`}
                            className="font-semibold text-muted-foreground hover:text-brand"
                          >
                            Explore {category} →
                          </Link>
                        )}
                        <Link
                          href={`/blog/${article.slug}`}
                          className="font-bold uppercase tracking-wider text-brand"
                        >
                          Read Guide →
                        </Link>
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Closing CTA banner (clean, above footer) */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/60 bg-card p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Ready to turn these field notes into your real Bali adventure?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Licensed local guides · Instant confirmation · Free reschedule ≥24h
            </p>
          </div>
          <Link
            href="/experiences"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#FACC15] px-5 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EAB308]"
          >
            Explore All Guided Adventures
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}