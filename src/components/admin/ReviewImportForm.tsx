'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import {
  IMPORT_PLATFORMS,
  projectedAverage,
  ratingMixReminder,
  type ImportPlatform,
} from '@/lib/reviewImport';

export interface ImportVentureOption {
  id: string;
  title: string;
  approvedCount: number;
  averageRating: number;
}

interface ReviewImportFormProps {
  ventures: ImportVentureOption[];
  /** ISO date from the server so SSR and hydration agree. */
  today: string;
}

interface DraftRow {
  key: number;
  origin: 'manual' | 'paste';
  ventureId: string;
  originalPlatform: ImportPlatform;
  guestName: string;
  guestLocation: string;
  rating: number;
  visitDate: string;
  comment: string;
}

function emptyRow(key: number, ventureId: string, today: string): DraftRow {
  return {
    key,
    origin: 'manual',
    ventureId,
    originalPlatform: 'Tripadvisor',
    guestName: '',
    guestLocation: '',
    rating: 5,
    visitDate: today,
    comment: '',
  };
}

/** Owner-only importer for genuine reviews copied from their own OTA listings. */
export function ReviewImportForm({ ventures, today }: ReviewImportFormProps) {
  const router = useRouter();
  const [rows, setRows] = useState<DraftRow[]>(() => [
    emptyRow(1, ventures[0]?.id ?? '', today),
  ]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const update = (key: number, patch: Partial<DraftRow>) => {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const advisories = ventures
    .map((venture) => {
      const addedRatings = rows
        .filter((row) => row.ventureId === venture.id)
        .map((row) => row.rating);
      if (addedRatings.length === 0) return null;
      return {
        id: venture.id,
        title: venture.title,
        average: projectedAverage(venture.averageRating, venture.approvedCount, addedRatings),
        count: venture.approvedCount + addedRatings.length,
        reminder: ratingMixReminder(venture.averageRating, venture.approvedCount, addedRatings),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const submit = async () => {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch('/api/admin/reviews/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviews: rows.map((row) => ({
            ventureId: row.ventureId,
            originalPlatform: row.originalPlatform,
            guestName: row.guestName,
            guestLocation: row.guestLocation,
            rating: row.rating,
            visitDate: row.visitDate,
            comment: row.comment,
          })),
        }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error?.message ?? 'Import failed');
      setMessage(`Imported ${data.data.created as number} genuine review(s). Ratings recalculated.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setBusy(false);
    }
  };

  if (ventures.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-gray-300 p-4 text-sm text-gray-500">
        Create a product before importing reviews.
      </p>
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-bold text-gray-900 dark:text-white">
            Import real reviews from your OTA accounts
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Copy reviews guests already wrote on Viator, GetYourGuide, Tripadvisor or Airbnb
            Experiences. Only import genuine text — never invent a rating.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {rows.map((row, index) => (
          <div
            key={row.key}
            className="space-y-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Review {index + 1}</p>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}
                  aria-label={`Remove review ${index + 1}`}
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-red-600"
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Product
                <select
                  aria-label={`Product for review ${index + 1}`}
                  value={row.ventureId}
                  onChange={(event) => update(row.key, { ventureId: event.target.value })}
                  className="mt-1 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-600 dark:bg-gray-900"
                >
                  {ventures.map((venture) => (
                    <option key={venture.id} value={venture.id}>
                      {venture.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Original platform
                <select
                  aria-label={`Platform for review ${index + 1}`}
                  value={row.originalPlatform}
                  onChange={(event) =>
                    update(row.key, { originalPlatform: event.target.value as ImportPlatform })
                  }
                  className="mt-1 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-600 dark:bg-gray-900"
                >
                  {IMPORT_PLATFORMS.map((platform) => (
                    <option key={platform} value={platform}>
                      {platform}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Guest name
                <input
                  aria-label={`Guest name for review ${index + 1}`}
                  value={row.guestName}
                  onChange={(event) => update(row.key, { guestName: event.target.value })}
                  maxLength={60}
                  className="mt-1 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-600 dark:bg-gray-900"
                />
              </label>

              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Guest location
                <input
                  aria-label={`Guest location for review ${index + 1}`}
                  value={row.guestLocation}
                  onChange={(event) => update(row.key, { guestLocation: event.target.value })}
                  maxLength={80}
                  className="mt-1 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-600 dark:bg-gray-900"
                />
              </label>

              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Rating
                <select
                  aria-label={`Rating for review ${index + 1}`}
                  value={row.rating}
                  onChange={(event) => update(row.key, { rating: Number(event.target.value) })}
                  className="mt-1 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-600 dark:bg-gray-900"
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} star{rating === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Visit date
                <input
                  aria-label={`Visit date for review ${index + 1}`}
                  type="date"
                  value={row.visitDate}
                  onChange={(event) => update(row.key, { visitDate: event.target.value })}
                  className="mt-1 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-2 text-sm dark:border-gray-600 dark:bg-gray-900"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
              Verbatim comment
              <textarea
                aria-label={`Comment for review ${index + 1}`}
                value={row.comment}
                onChange={(event) => update(row.key, { comment: event.target.value })}
                minLength={20}
                maxLength={500}
                rows={3}
                className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-2 py-2 text-sm dark:border-gray-600 dark:bg-gray-900"
              />
            </label>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setRows((current) => [
              ...current,
              emptyRow(Math.max(...current.map((row) => row.key)) + 1, current[0]?.ventureId ?? '', today),
            ])
          }
          disabled={rows.length >= 20}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-gray-300 px-3 text-sm font-semibold text-gray-700 disabled:opacity-50 dark:text-gray-200"
        >
          <Plus className="h-4 w-4" /> Add another review
        </button>
      </div>

      {advisories.length > 0 && (
        <div
          aria-live="polite"
          className="mt-4 space-y-1 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-100"
        >
          <p className="font-semibold">Rating helper · target a natural 4.8★–4.9★ mix</p>
          {advisories.map((item) => (
            <p key={item.id}>
              {item.title}: projected {item.average.toFixed(2)}★ from {item.count} reviews.
              {item.reminder ? ` ${item.reminder}` : ''}
            </p>
          ))}
          <p>This is advice only — it never blocks the import.</p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={busy}
        className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-neutral-900 px-4 text-sm font-semibold text-white disabled:opacity-60 dark:bg-white dark:text-neutral-900"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Import {rows.length} review{rows.length === 1 ? '' : 's'}
      </button>
    </section>
  );
}
