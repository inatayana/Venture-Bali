'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Loader2, ExternalLink } from 'lucide-react';
import Link from 'next/link';
interface ArticleRow {
  id: string;
  slug: string;
  title: Record<string, string> | string;
  keywords: string[];
  tags: string[];
  publishedAt: string | null;
  aiGenerated: boolean;
  createdAt: string;
}

interface VentureOption {
  title: string;
  slug: string;
}

type FieldErrors = Record<string, string[] | undefined>;

const CATEGORY_OPTIONS = [
  { value: 'ATV', label: 'ATV & Off-Road' },
  { value: 'Rafting', label: 'Rafting' },
  { value: 'Tubing', label: 'River Tubing' },
  { value: 'Cycling', label: 'Cycling' },
  { value: 'Trekking', label: 'Trekking & Hiking' },
  { value: 'Water Sports', label: 'Water Sports' },
  { value: 'Snorkeling', label: 'Snorkeling & Diving' },
  { value: 'Extreme', label: 'Extreme Adventures' },
  { value: 'Combo', label: 'Adventure Combo Packages' },
];

function readTitle(value: ArticleRow['title']): string {
  if (typeof value === 'string') return value;
  return value?.en ?? value?.id ?? '(untitled)';
}

function FieldError({ errors, name }: { errors: FieldErrors; name: string }) {
  const messages = errors[name];
  if (!messages?.length) return null;
  return (
    <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
      {messages.join(', ')}
    </p>
  );
}

export function AiContentWizard() {
  const [title, setTitle] = useState('');
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [category, setCategory] = useState('ATV');
  const [destination, setDestination] = useState('');
  const [ventureSlug, setVentureSlug] = useState('');
  const [language, setLanguage] = useState<'en' | 'id'>('en');
  const [publish, setPublish] = useState(false);

  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [ventures, setVentures] = useState<VentureOption[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadArticles = async (targetPage = 1) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(`/api/admin/content?page=${targetPage}`);
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setLoadError(payload?.error?.message ?? 'Could not load the article list.');
        return;
      }
      setArticles(payload.data.articles as ArticleRow[]);
      setVentures(payload.data.ventures as VentureOption[]);
      setPage(payload.data.page as number);
      setTotalPages(payload.data.totalPages as number);
    } catch {
      setLoadError('Could not load the article list.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadArticles(1);
  }, []);

  const handleGenerate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setFieldErrors({});
    setIsGenerating(true);

    try {
      const response = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          primaryKeyword,
          category,
          destination: destination || undefined,
          ventureSlug: ventureSlug || undefined,
          language,
          publish,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        if (payload?.error?.code === 'VALIDATION_ERROR' && payload.error.fields) {
          setFieldErrors(payload.error.fields as FieldErrors);
        }
        setError(payload?.error?.message ?? 'The article could not be generated.');
        return;
      }

      setSuccess(
        `Saved "${readTitle(payload.data.title as ArticleRow['title'])}" as /blog/${payload.data.slug}${publish ? ' and published it' : ''}.`
      );
      setTitle('');
      setPrimaryKeyword('');
      await loadArticles(1);
    } catch {
      setError('The article could not be generated.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggle = async (article: ArticleRow) => {
    setBusyId(article.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/content/${article.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !article.publishedAt }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload?.error?.message ?? 'Update failed');
      setSuccess(article.publishedAt ? 'Article moved back to draft.' : 'Article published.');
      await loadArticles(page);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update article.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/content/${id}`, { method: 'DELETE' });
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload?.error?.message ?? 'Delete failed');
      setSuccess('Article deleted.');
      setConfirmDeleteId(null);
      await loadArticles(page);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete article.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-bold text-gray-900 dark:text-white">AI Content</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Generate long-tail SEO articles. Every article is validated against the title
          constitution and the 9-category taxonomy before it is stored.
        </p>
      </header>

      <form
        onSubmit={handleGenerate}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="lg:col-span-2">
            <label htmlFor="content-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Title (45-60 characters)
            </label>
            <input
              id="content-title"
              required
              minLength={45}
              maxLength={60}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ubud Jungle ATV Ride through Rice Terraces and Waterfalls"
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 rounded-lg text-sm outline-none focus:border-brand-ink"
            />
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{title.length} / 60 characters</p>
            <FieldError errors={fieldErrors} name="title" />
          </div>

          <div>
            <label htmlFor="content-keyword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Primary keyword
            </label>
            <input
              id="content-keyword"
              required
              value={primaryKeyword}
              onChange={(event) => setPrimaryKeyword(event.target.value)}
              placeholder="Ubud ATV"
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 rounded-lg text-sm outline-none focus:border-brand-ink"
            />
            <FieldError errors={fieldErrors} name="primaryKeyword" />
          </div>

          <div>
            <label htmlFor="content-category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Category
            </label>
            <select
              id="content-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 rounded-lg text-sm outline-none focus:border-brand-ink"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError errors={fieldErrors} name="category" />
          </div>

          <div>
            <label htmlFor="content-destination" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Destination (optional)
            </label>
            <input
              id="content-destination"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              placeholder="Ubud"
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 rounded-lg text-sm outline-none focus:border-brand-ink"
            />
            <FieldError errors={fieldErrors} name="destination" />
          </div>

          <div>
            <label htmlFor="content-venture" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Link to product (optional)
            </label>
            <select
              id="content-venture"
              value={ventureSlug}
              onChange={(event) => setVentureSlug(event.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 rounded-lg text-sm outline-none focus:border-brand-ink"
            >
              <option value="">No product link</option>
              {ventures.map((venture) => (
                <option key={venture.slug} value={venture.slug}>
                  {venture.title}
                </option>
              ))}
            </select>
            <FieldError errors={fieldErrors} name="ventureSlug" />
          </div>

          <div>
            <label htmlFor="content-language" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Language
            </label>
            <select
              id="content-language"
              value={language}
              onChange={(event) => setLanguage(event.target.value as 'en' | 'id')}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 rounded-lg text-sm outline-none focus:border-brand-ink"
            >
              <option value="en">English</option>
              <option value="id">Bahasa Indonesia</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 pb-2.5">
              <input
                type="checkbox"
                checked={publish}
                onChange={(event) => setPublish(event.target.checked)}
                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600"
              />
              Publish immediately
            </label>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-100 dark:border-red-900/30 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border border-green-100 dark:border-green-900/30 rounded-lg px-3 py-2">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-ink text-white font-medium text-sm hover:bg-neutral-800 disabled:opacity-60 disabled:cursor-not-allowed min-h-[44px]"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {isGenerating ? 'Generating…' : 'Generate article'}
        </button>
      </form>

      <section className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold text-gray-900 dark:text-white">Articles</h2>
          <button
            type="button"
            onClick={() => void loadArticles(page)}
            className="text-sm text-brand-ink dark:text-brand underline"
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <p className="text-sm text-gray-600 dark:text-gray-400 p-6 text-center">Loading…</p>
        ) : loadError ? (
          <div className="p-6 text-center space-y-3">
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadArticles(page)}
              className="px-4 py-2 rounded-lg bg-brand-ink text-white text-sm min-h-[44px]"
            >
              Retry
            </button>
          </div>
        ) : articles.length === 0 ? (
          <p className="text-sm text-gray-600 dark:text-gray-400 p-6 text-center">
            No articles yet. Generate one above.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-gray-50 dark:divide-gray-800">
              {articles.map((article) => (
                <li key={article.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/blog/${article.slug}`}
                        className="font-medium text-gray-900 dark:text-white text-sm hover:underline inline-flex items-center gap-1"
                      >
                        {readTitle(article.title)} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <p className="text-xs text-gray-600 dark:text-gray-400 font-mono mt-0.5">/blog/{article.slug}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        disabled={busyId === article.id}
                        onClick={() => void handleToggle(article)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg bg-brand/20 text-brand-ink min-h-[44px] disabled:opacity-50"
                      >
                        {article.publishedAt ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === article.id}
                        onClick={() => setConfirmDeleteId(article.id)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg text-red-600 border border-red-200 min-h-[44px] disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    {article.publishedAt ? (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
                        Published
                      </span>
                    ) : (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400">
                        Draft
                      </span>
                    )}
                    {article.aiGenerated && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-brand/40 text-neutral-900 dark:text-brand-ink">
                        AI generated
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="px-5 py-4 flex items-center justify-between border-t border-gray-100 dark:border-gray-700">
                <span className="text-xs text-gray-600 dark:text-gray-400">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || isLoading}
                    onClick={() => void loadArticles(page - 1)}
                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-40 min-h-[44px]"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages || isLoading}
                    onClick={() => void loadArticles(page + 1)}
                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-40 min-h-[44px]"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {confirmDeleteId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete this article?"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h2 className="font-heading text-lg font-bold text-gray-900 dark:text-white">
              Delete this article?
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              This removes the article from the site and the sitemap. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm min-h-[44px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(confirmDeleteId)}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm min-h-[44px]"
              >
                Delete article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
