'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Upload } from 'lucide-react';

const SAMPLE = `[
  { "url": "https://baliwild.com/blog/ubud-atv-ride", "date": "2026-11-01", "impressions": 1200, "clicks": 40, "ctr": 0.033, "position": 12.5 }
]`;

export function GrowthImportPanel() {
  const router = useRouter();
  const [source, setSource] = useState<'GSC' | 'GA4'>('GSC');
  const [raw, setRaw] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submit = async () => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    let rows: unknown;
    try {
      rows = JSON.parse(raw);
    } catch {
      setError('The JSON is invalid.');
      setIsLoading(false);
      return;
    }
    try {
      const response = await fetch('/api/admin/growth/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, rows }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json?.error?.message ?? 'Import failed.');
        return;
      }
      setSuccess(`Imported ${json.data.imported} ${source} rows.`);
      setRaw('');
      router.refresh();
    } catch {
      setError('Import failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
          Import search performance
        </h2>
        <select
          aria-label="Source"
          value={source}
          onChange={(e) => setSource(e.target.value as 'GSC' | 'GA4')}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-white/20 dark:bg-neutral-900"
        >
          <option value="GSC">Google Search Console</option>
          <option value="GA4">GA4</option>
        </select>
      </div>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Paste a JSON array of rows (URL, date YYYY-MM-DD, impressions, clicks, ctr, position). Nothing is
        estimated — only imported rows are stored.
      </p>
      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={6}
        placeholder={SAMPLE}
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 font-mono text-xs outline-none focus:border-brand-ink dark:border-white/20 dark:bg-neutral-900"
      />
      {error && (
        <p role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/30 dark:text-green-300">
          {success}
        </p>
      )}
      <button
        type="button"
        onClick={() => void submit()}
        disabled={isLoading || !raw.trim()}
        className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand-ink px-4 text-sm font-semibold text-white disabled:opacity-50 dark:bg-brand dark:text-brand-ink"
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        Import rows
      </button>
    </section>
  );
}