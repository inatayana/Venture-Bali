'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Pencil, Plus, Sparkles } from 'lucide-react';
import { AiArticleWizard } from '@/components/admin/AiArticleWizard';
import { ArticleEditor } from '@/components/admin/ArticleEditor';
import { effectiveStatus } from '@/lib/articleStatus';

interface ArticleRow {
  id: string;
  slug: string;
  title: Record<string, string> | string;
  excerpt: string | null;
  status: string | null;
  publishedAt: string | null;
  scheduledFor: string | null;
  seoScore: number | null;
  aiGenerated: boolean;
  updatedAt: string;
}

function readTitle(value: ArticleRow['title']): string {
  if (typeof value === 'string') return value;
  return value?.en ?? value?.id ?? '(untitled)';
}

const STATUS_STYLES: Record<string, string> = {
  DRAFT: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  IN_REVIEW: 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400',
  PUBLISHED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  SCHEDULED: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400',
  ARCHIVED: 'bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-300',
};

export function ContentManager() {
  const [mode, setMode] = useState<'manual' | 'ai'>('manual');
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/api/admin/articles');
      const json = await response.json();
      if (!response.ok || !json.success) throw new Error(json?.error?.message ?? 'Could not load articles.');
      setArticles(json.data.articles as ArticleRow[]);
    } catch (cause) {
      setLoadError(cause instanceof Error ? cause.message : 'Could not load articles.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode === 'manual') void load();
  }, [mode, load]);

  const onSaved = useCallback(() => {
    setCreating(false);
    setEditingId(null);
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900 dark:text-white">
            Content Studio
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
            Manual authoring and AI-assisted drafts, validated by one shared SEO ruleset.
          </p>
        </div>
        <div className="inline-flex rounded-full border border-neutral-200 p-1 dark:border-white/10">
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`min-h-[36px] rounded-full px-4 text-sm font-semibold ${
              mode === 'manual' ? 'bg-brand text-brand-ink' : 'text-neutral-500'
            }`}
          >
            Manual
          </button>
          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${
              mode === 'ai' ? 'bg-brand text-brand-ink' : 'text-neutral-500'
            }`}
          >
            <Sparkles className="h-4 w-4" /> AI
          </button>
        </div>
      </header>

      {mode === 'ai' ? (
        <AiArticleWizard />
      ) : creating || editingId ? (
        <ArticleEditor
          articleId={editingId ?? undefined}
          onSaved={onSaved}
          onCancelEdit={() => {
            setCreating(false);
            setEditingId(null);
          }}
        />
      ) : (
        <>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setCreating(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand-ink px-4 text-sm font-semibold text-white dark:bg-brand dark:text-brand-ink"
            >
              <Plus className="h-4 w-4" /> New article
            </button>
          </div>

          <section className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900">
            {isLoading ? (
              <p className="p-6 text-center text-sm text-gray-500">Loading…</p>
            ) : loadError ? (
              <div className="space-y-3 p-6 text-center">
                <p role="alert" className="text-sm text-red-600">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void load()}
                  className="min-h-[44px] rounded-lg bg-brand-ink px-4 text-sm text-white"
                >
                  Retry
                </button>
              </div>
            ) : articles.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-500">
                No articles yet. Create one manually or generate with AI.
              </p>
            ) : (
              <ul className="divide-y divide-gray-50 dark:divide-gray-800">
                {articles.map((article) => {
                  const status = effectiveStatus(article);
                  return (
                    <li key={article.id} className="flex items-start justify-between gap-3 px-5 py-3">
                      <div className="min-w-0">
                        <Link
                          href={`/blog/${article.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-gray-900 hover:underline dark:text-white"
                        >
                          {readTitle(article.title)}
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                              STATUS_STYLES[status] ?? STATUS_STYLES.DRAFT
                            }`}
                          >
                            {status}
                          </span>
                          {typeof article.seoScore === 'number' && (
                            <span className="text-xs text-gray-500 dark:text-neutral-400">
                              SEO {article.seoScore}
                            </span>
                          )}
                          {article.aiGenerated && (
                            <span className="rounded-full bg-brand/40 px-2 py-0.5 text-xs font-medium text-neutral-900 dark:text-brand-ink">
                              AI
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCreating(false);
                          setEditingId(article.id);
                        }}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-neutral-300 px-3 text-xs font-semibold dark:border-white/20"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}