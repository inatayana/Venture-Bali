'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2, Check, EyeOff } from 'lucide-react';

interface ReviewModerationActionsProps {
  reviewId: string;
  isApproved?: boolean;
}

/**
 * Reviews are published on submit, but admin can:
 * - Hide (unpublish) a published review
 * - Approve (publish) a pending review
 * - Delete a review permanently
 * Strict Vendor Masking: Only BaliWild / PT Natayana Bali Tours branding is shown.
 */
export function ReviewModerationActions({ reviewId, isApproved = true }: ReviewModerationActionsProps) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAction = async (action: 'approve' | 'hide' | 'delete') => {
    const confirmMessages = {
      approve: 'Publish this review? It will appear on the product page immediately.',
      hide: 'Hide this review? It will be removed from the product page but kept in the database.',
      delete: 'Delete this review permanently? This cannot be undone.',
    };

    if (!window.confirm(confirmMessages[action])) {
      return;
    }

    setPending(action);
    setError(null);
    try {
      const response = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error?.message ?? 'Action failed');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!isApproved && (
        <button
          type="button"
          onClick={() => runAction('approve')}
          disabled={pending !== null}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-green-200 px-3 text-xs font-semibold text-green-700 transition-colors hover:border-green-400 hover:bg-green-50 disabled:opacity-60"
        >
          {pending === 'approve' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Approve
        </button>
      )}
      {isApproved && (
        <button
          type="button"
          onClick={() => runAction('hide')}
          disabled={pending !== null}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-amber-200 px-3 text-xs font-semibold text-amber-700 transition-colors hover:border-amber-400 hover:bg-amber-50 disabled:opacity-60"
        >
          {pending === 'hide' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
          Hide
        </button>
      )}
      <button
        type="button"
        onClick={() => runAction('delete')}
        disabled={pending !== null}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 transition-colors hover:border-red-300 hover:text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        {pending === 'delete' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        Delete
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
