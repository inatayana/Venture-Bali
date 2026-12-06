'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Loader2, Save, Sparkles } from 'lucide-react';
import { CATEGORY_REGISTRY } from '@/lib/taxonomy';
import { validateSeoContent } from '@/lib/seoValidate';
import { SerpPreview } from '@/components/admin/SerpPreview';
import { cn } from '@/utils/cn';

export interface ArticleEditorProps {
  /** Existing article id → edit mode; omit for create. */
  articleId?: string;
  /** Prefill the form (used by the AI-assisted wizard). */
  initialForm?: Partial<FormState>;
  /** Step to open on (used by the AI-assisted wizard). */
  initialStep?: number;
  onSaved?: (result: { id: string; slug: string; status: string }) => void;
  onCancelEdit?: () => void;
}

interface VentureOption {
  id: string;
  title: string;
  slug: string;
}

interface FormState {
  title: string;
  primaryKeyword: string;
  slug: string;
  metaDescription: string;
  category: string;
  content: string;
  excerpt: string;
  ogImage: string;
  canonicalUrl: string;
  sourceUrls: string;
  lang: 'en' | 'id';
  destination: string;
  intent: string;
  audience: string;
  angle: string;
  cta: string;
  relatedVentureIds: string[];
}

const EMPTY: FormState = {
  title: '',
  primaryKeyword: '',
  slug: '',
  metaDescription: '',
  category: CATEGORY_REGISTRY[0].short,
  content: '',
  excerpt: '',
  ogImage: '',
  canonicalUrl: '',
  sourceUrls: '',
  lang: 'en',
  destination: '',
  intent: '',
  audience: '',
  angle: '',
  cta: '',
  relatedVentureIds: [],
};

const STEPS = ['Brief', 'Content', 'SEO fields', 'Preview & save'] as const;

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function wordCount(content: string): number {
  return content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

export function ArticleEditor({ articleId, initialForm, initialStep, onSaved, onCancelEdit }: ArticleEditorProps) {
  const [form, setForm] = useState<FormState>(() => ({ ...EMPTY, ...initialForm }));
  const [step, setStep] = useState(initialStep ?? 0);
  const [ventures, setVentures] = useState<VentureOption[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(articleId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const set = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  useEffect(() => {
    fetch('/api/admin/content')
      .then((res) => res.json())
      .then((json) => {
        if (json?.success) setVentures(json.data.ventures as VentureOption[]);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!articleId) {
      // AI wizard prefills via initialForm (component is remounted with a key).
      if (!initialForm) {
        setForm(EMPTY);
        setStep(0);
      }
      return;
    }
    setIsLoading(true);
    fetch(`/api/admin/articles/${articleId}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json?.success) throw new Error(json?.error?.message ?? 'Could not load the article.');
        const row = json.data as Record<string, unknown>;
        const lang = row.lang === 'id' ? 'id' : 'en';
        const read = (value: unknown): string => {
          if (typeof value === 'string') return value;
          if (value && typeof value === 'object') {
            const obj = value as Record<string, unknown>;
            return String(obj[lang] ?? obj.en ?? obj.id ?? '');
          }
          return '';
        };
        const tags = Array.isArray(row.tags) ? (row.tags as string[]) : [];
        const related = Array.isArray(row.relatedVentures)
          ? (row.relatedVentures as { ventureId: string }[]).map((item) => item.ventureId)
          : [];
        setForm({
          title: read(row.title),
          primaryKeyword: String(row.primaryKeyword ?? ''),
          slug: String(row.slug ?? ''),
          metaDescription: read(row.metaDesc),
          category: tags[0] ?? CATEGORY_REGISTRY[0].short,
          content: String(row.content ?? ''),
          excerpt: String(row.excerpt ?? ''),
          ogImage: String(row.ogImage ?? ''),
          canonicalUrl: String(row.canonicalUrl ?? ''),
          sourceUrls: Array.isArray(row.sourceUrls) ? (row.sourceUrls as string[]).join('\n') : '',
          lang,
          destination: tags[1] ?? '',
          intent: '',
          audience: '',
          angle: '',
          cta: '',
          relatedVentureIds: related,
        });
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load the article.'))
      .finally(() => setIsLoading(false));
  }, [articleId, initialForm]);

  const validation = useMemo(
    () =>
      validateSeoContent({
        title: form.title,
        primaryKeyword: form.primaryKeyword,
        slug: form.slug,
        metaDescription: form.metaDescription,
        category: form.category,
        content: form.content,
        excerpt: form.excerpt,
        sourceUrls: form.sourceUrls
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      }),
    [form]
  );

  const words = wordCount(form.content);

  const save = async (status: 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED') => {
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    const payload = {
      title: form.title,
      primaryKeyword: form.primaryKeyword,
      slug: form.slug || toSlug(form.title),
      metaDescription: form.metaDescription,
      category: form.category,
      content: form.content,
      excerpt: form.excerpt || undefined,
      ogImage: form.ogImage || undefined,
      canonicalUrl: form.canonicalUrl || undefined,
      sourceUrls: form.sourceUrls
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      lang: form.lang,
      status,
      destination: form.destination || undefined,
      intent: form.intent || undefined,
      audience: form.audience || undefined,
      angle: form.angle || undefined,
      cta: form.cta || undefined,
      wordCount: words,
      relatedVentureIds: form.relatedVentureIds,
    };

    try {
      const response = await fetch(articleId ? `/api/admin/articles/${articleId}` : '/api/admin/articles', {
        method: articleId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        const fieldErrors = json?.error?.fields;
        const detail = Array.isArray(fieldErrors?.seo)
          ? fieldErrors.seo.join(' ')
          : (json?.error?.message ?? 'Could not save the article.');
        setError(detail);
        return;
      }
      setSuccess(`Saved as ${status.toLowerCase()} · /blog/${json.data.slug}`);
      onSaved?.(json.data as { id: string; slug: string; status: string });
      if (!articleId) {
        setForm(EMPTY);
        setStep(0);
      }
    } catch {
      setError('Could not save the article.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-neutral-200 p-10 text-sm text-neutral-500 dark:border-white/10">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading article…
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900">
      {/* Stepper */}
      <div className="flex items-center gap-1 border-b border-neutral-100 px-4 py-3 dark:border-white/10">
        {STEPS.map((label, index) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(index)}
            className={cn(
              'flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors',
              index === step
                ? 'bg-brand text-brand-ink'
                : index < step
                  ? 'text-brand-ink dark:text-brand'
                  : 'text-neutral-400'
            )}
          >
            {index < step ? <Check className="h-3.5 w-3.5" /> : <span>{index + 1}</span>}
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {step === 0 && (
            <section className="space-y-4">
              <h3 className="font-heading text-lg font-semibold text-neutral-900 dark:text-white">
                Brief
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Primary keyword
                  </span>
                  <input
                    value={form.primaryKeyword}
                    onChange={(e) => set('primaryKeyword', e.target.value)}
                    placeholder="Ubud ATV"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Category
                  </span>
                  <select
                    value={form.category}
                    onChange={(e) => set('category', e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  >
                    {CATEGORY_REGISTRY.map((category) => (
                      <option key={category.slug} value={category.short}>
                        {category.canonical}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Destination (optional)
                  </span>
                  <input
                    value={form.destination}
                    onChange={(e) => set('destination', e.target.value)}
                    placeholder="Ubud"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Search intent
                  </span>
                  <select
                    value={form.intent}
                    onChange={(e) => set('intent', e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  >
                    <option value="">Not set</option>
                    <option value="informational">Informational</option>
                    <option value="commercial">Commercial</option>
                    <option value="transactional">Transactional</option>
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Audience
                  </span>
                  <input
                    value={form.audience}
                    onChange={(e) => set('audience', e.target.value)}
                    placeholder="First-time visitors"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Angle
                  </span>
                  <input
                    value={form.angle}
                    onChange={(e) => set('angle', e.target.value)}
                    placeholder="Price + what to expect"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  />
                </label>
              </div>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Related products
                </span>
                <div className="flex flex-wrap gap-2">
                  {ventures.map((venture) => {
                    const active = form.relatedVentureIds.includes(venture.id);
                    return (
                      <button
                        key={venture.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          set(
                            'relatedVentureIds',
                            active
                              ? form.relatedVentureIds.filter((id) => id !== venture.id)
                              : [...form.relatedVentureIds, venture.id]
                          )
                        }
                        className={cn(
                          'min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors',
                          active
                            ? 'border-brand bg-brand text-brand-ink'
                            : 'border-neutral-200 text-neutral-600 hover:border-brand-ink dark:border-white/10 dark:text-neutral-300'
                        )}
                      >
                        {venture.title}
                      </button>
                    );
                  })}
                </div>
              </label>
            </section>
          )}

          {step === 1 && (
            <section className="space-y-4">
              <h3 className="font-heading text-lg font-semibold text-neutral-900 dark:text-white">
                Content
              </h3>
              <label className="block text-sm">
                <span className="mb-1 flex items-center justify-between font-medium text-neutral-700 dark:text-neutral-300">
                  <span>Title</span>
                  <span className="text-xs text-neutral-400">{form.title.length}/60</span>
                </span>
                <input
                  value={form.title}
                  onChange={(e) => {
                    set('title', e.target.value);
                    if (!form.slug || form.slug === toSlug(form.title)) set('slug', toSlug(e.target.value));
                  }}
                  placeholder="Ubud ATV Ride through Rice Terraces and Waterfalls"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
                <FieldError message={validation.errors.find((e) => e.toLowerCase().includes('title'))} />
              </label>
              <label className="block text-sm">
                <span className="mb-1 flex items-center justify-between font-medium text-neutral-700 dark:text-neutral-300">
                  <span>Body (markdown)</span>
                  <span className="text-xs text-neutral-400">
                    {words} words · {validation.readingTime} min read
                  </span>
                </span>
                <textarea
                  value={form.content}
                  onChange={(e) => set('content', e.target.value)}
                  rows={16}
                  placeholder={'## What to expect\n\nWrite the article in markdown…'}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Excerpt (optional)
                </span>
                <input
                  value={form.excerpt}
                  onChange={(e) => set('excerpt', e.target.value)}
                  placeholder="One-sentence summary for cards and social."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-4">
              <h3 className="font-heading text-lg font-semibold text-neutral-900 dark:text-white">
                SEO fields
              </h3>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">Slug</span>
                <div className="flex gap-2">
                  <input
                    value={form.slug}
                    onChange={(e) => set('slug', e.target.value)}
                    placeholder="ubud-atv-ride"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  />
                  <button
                    type="button"
                    onClick={() => set('slug', toSlug(form.title))}
                    className="min-h-[44px] shrink-0 rounded-lg border border-neutral-300 px-3 text-xs font-semibold dark:border-white/20"
                  >
                    From title
                  </button>
                </div>
                <FieldError message={validation.errors.find((e) => e.toLowerCase().includes('slug'))} />
              </label>
              <label className="block text-sm">
                <span className="mb-1 flex items-center justify-between font-medium text-neutral-700 dark:text-neutral-300">
                  <span>Meta description</span>
                  <span className="text-xs text-neutral-400">{form.metaDescription.length}/155</span>
                </span>
                <textarea
                  value={form.metaDescription}
                  onChange={(e) => set('metaDescription', e.target.value)}
                  rows={3}
                  placeholder="120-155 characters."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Social image URL (optional)
                  </span>
                  <input
                    value={form.ogImage}
                    onChange={(e) => set('ogImage', e.target.value)}
                    placeholder="https://…/og.jpg"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Canonical override (optional)
                  </span>
                  <input
                    value={form.canonicalUrl}
                    onChange={(e) => set('canonicalUrl', e.target.value)}
                    placeholder="https://baliwild.com/blog/…"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                    Language
                  </span>
                  <select
                    value={form.lang}
                    onChange={(e) => set('lang', e.target.value as 'en' | 'id')}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                  >
                    <option value="en">English</option>
                    <option value="id">Bahasa Indonesia</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Source URLs (one per line, optional)
                </span>
                <textarea
                  value={form.sourceUrls}
                  onChange={(e) => set('sourceUrls', e.target.value)}
                  rows={3}
                  placeholder="https://…"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
            </section>
          )}

          {step === 3 && (
            <section className="space-y-4">
              <h3 className="font-heading text-lg font-semibold text-neutral-900 dark:text-white">
                Review &amp; save
              </h3>
              <div className="rounded-lg border border-neutral-200 p-4 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">SEO score</p>
                  <p className="text-lg font-bold text-brand-ink dark:text-brand">{validation.score}/100</p>
                </div>
                <ul className="mt-2 space-y-1">
                  {validation.checks
                    .filter((check) => !check.ok)
                    .map((check) => (
                      <li key={check.field} className="flex items-start gap-2 text-xs">
                        <span
                          className={cn(
                            'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
                            check.level === 'critical' ? 'bg-red-500' : 'bg-amber-500'
                          )}
                        />
                        <span className="text-neutral-600 dark:text-neutral-300">{check.message}</span>
                      </li>
                    ))}
                  {validation.checks.every((check) => check.ok) && (
                    <li className="text-xs text-green-600 dark:text-green-400">
                      All checks passed. Ready to publish.
                    </li>
                  )}
                </ul>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void save('DRAFT')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-neutral-300 px-4 text-sm font-semibold disabled:opacity-50 dark:border-white/20"
                >
                  <Save className="h-4 w-4" /> Save draft
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void save('IN_REVIEW')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-neutral-300 px-4 text-sm font-semibold disabled:opacity-50 dark:border-white/20"
                >
                  Submit for review
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void save('PUBLISHED')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand-ink px-4 text-sm font-semibold text-white disabled:opacity-50 dark:bg-brand dark:text-brand-ink"
                >
                  <Sparkles className="h-4 w-4" /> Publish
                </button>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Publishing and archiving require an ADMIN role; EDITOR can save drafts and request
                review.
              </p>
            </section>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-900/30 dark:text-red-300"
            >
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="rounded-lg border border-green-100 bg-green-50 px-3 py-2 text-sm text-green-700 dark:border-green-900/30 dark:bg-green-900/30 dark:text-green-300"
            >
              {success}
            </p>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => (step === 0 ? onCancelEdit?.() : setStep(step - 1))}
              className="inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-neutral-500"
            >
              <ChevronLeft className="h-4 w-4" /> {step === 0 ? 'Close' : 'Back'}
            </button>
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-neutral-900 px-4 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <SerpPreview
            title={form.title}
            metaDescription={form.metaDescription}
            slug={form.slug || toSlug(form.title)}
            ogImage={form.ogImage || undefined}
          />
        </aside>
      </div>
    </div>
  );
}