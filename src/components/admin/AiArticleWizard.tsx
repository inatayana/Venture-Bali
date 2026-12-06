'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { CATEGORY_REGISTRY } from '@/lib/taxonomy';
import { ArticleEditor } from '@/components/admin/ArticleEditor';
import { cn } from '@/utils/cn';

const STEPS = ['Brief', 'Outline', 'Draft', 'SEO & save'] as const;

interface Brief {
  title: string;
  primaryKeyword: string;
  category: string;
  destination: string;
  audience: string;
  angle: string;
  intent: string;
  lang: 'en' | 'id';
}

const EMPTY_BRIEF: Brief = {
  title: '',
  primaryKeyword: '',
  category: CATEGORY_REGISTRY[0].short,
  destination: '',
  audience: '',
  angle: '',
  intent: '',
  lang: 'en',
};

interface Draft {
  content: string;
  metaDescription: string;
  keywords: string[];
  tags: string[];
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AiArticleWizard() {
  const [step, setStep] = useState(0);
  const [brief, setBrief] = useState<Brief>(EMPTY_BRIEF);
  const [outline, setOutline] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftKey, setDraftKey] = useState(0);

  const set = <K extends keyof Brief>(key: K, value: Brief[K]) =>
    setBrief((prev) => ({ ...prev, [key]: value }));

  const callAi = async (action: 'outline' | 'draft') => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/ai/article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          title: brief.title,
          primaryKeyword: brief.primaryKeyword,
          category: brief.category,
          destination: brief.destination || undefined,
          audience: brief.audience || undefined,
          angle: brief.angle || undefined,
          intent: brief.intent || undefined,
          language: brief.lang,
          outline: outline
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json?.error?.message ?? 'The AI request failed.');
        return;
      }
      if (action === 'outline') setOutline((json.data.outline as string[]).join('\n'));
      else setDraft(json.data as Draft);
    } catch {
      setError('The AI request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 3 && draft) {
    return (
      <ArticleEditor
        key={draftKey}
        initialStep={1}
        initialForm={{
          title: brief.title,
          primaryKeyword: brief.primaryKeyword,
          slug: toSlug(brief.title),
          metaDescription: draft.metaDescription,
          category: brief.category,
          content: draft.content,
          lang: brief.lang,
          destination: brief.destination,
          intent: brief.intent,
          audience: brief.audience,
          angle: brief.angle,
          relatedVentureIds: [],
        }}
        onCancelEdit={() => setStep(2)}
      />
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-white/10 dark:bg-neutral-900">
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
            {index < step ? <Sparkles className="h-3.5 w-3.5" /> : <span>{index + 1}</span>}
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className="space-y-5 p-5">
        {step === 0 && (
          <section className="space-y-4">
            <h3 className="font-heading text-lg font-semibold text-neutral-900 dark:text-white">
              Brief
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Working title (45-60 chars)
                </span>
                <input
                  value={brief.title}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="Ubud ATV Ride through Rice Terraces and Waterfalls"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Primary keyword
                </span>
                <input
                  value={brief.primaryKeyword}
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
                  value={brief.category}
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
                  value={brief.destination}
                  onChange={(e) => set('destination', e.target.value)}
                  placeholder="Ubud"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Audience (optional)
                </span>
                <input
                  value={brief.audience}
                  onChange={(e) => set('audience', e.target.value)}
                  placeholder="First-time visitors"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Angle (optional)
                </span>
                <input
                  value={brief.angle}
                  onChange={(e) => set('angle', e.target.value)}
                  placeholder="Price + what to expect"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">
                  Language
                </span>
                <select
                  value={brief.lang}
                  onChange={(e) => set('lang', e.target.value as 'en' | 'id')}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
                >
                  <option value="en">English</option>
                  <option value="id">Bahasa Indonesia</option>
                </select>
              </label>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-semibold text-neutral-900 dark:text-white">
                Outline
              </h3>
              <button
                type="button"
                disabled={isLoading || !brief.title || !brief.primaryKeyword}
                onClick={() => void callAi('outline')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-ink px-4 text-sm font-semibold text-white disabled:opacity-50 dark:bg-brand dark:text-brand-ink"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                {outline ? 'Regenerate outline' : 'Generate outline'}
              </button>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              One markdown heading per line (## or ###). Edit freely before generating the draft.
            </p>
            <textarea
              value={outline}
              onChange={(e) => setOutline(e.target.value)}
              rows={10}
              placeholder={'## What to expect\n## Duration and meeting point\n## What is included\n## Booking options'}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
            />
          </section>
        )}

        {step === 2 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-semibold text-neutral-900 dark:text-white">
                Draft
              </h3>
              <button
                type="button"
                disabled={isLoading || !brief.title || !brief.primaryKeyword}
                onClick={() => {
                  setDraft(null);
                  void callAi('draft');
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-ink px-4 text-sm font-semibold text-white disabled:opacity-50 dark:bg-brand dark:text-brand-ink"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                {draft ? 'Regenerate draft' : 'Generate draft'}
              </button>
            </div>
            {draft ? (
              <>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Draft ready. Review the markdown and meta on the next step — nothing is saved yet.
                </p>
                <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-500 dark:border-white/10 dark:bg-white/5">
                  {draft.content.trim().split(/\s+/).filter(Boolean).length} words · meta{' '}
                  {draft.metaDescription.length} chars · {draft.keywords.length} keywords
                </div>
              </>
            ) : (
              <p className="rounded-lg border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500 dark:border-white/20">
                Generate a draft from the brief and outline. You can edit everything afterwards.
              </p>
            )}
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

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
            className="inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-neutral-500 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-neutral-900 px-4 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!draft}
              onClick={() => {
                setDraftKey((key) => key + 1);
                setStep(3);
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-ink disabled:opacity-40"
            >
              Review &amp; save <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}