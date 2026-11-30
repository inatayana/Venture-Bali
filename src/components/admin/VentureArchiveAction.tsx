'use client';

import { useState } from 'react';
import { AlertTriangle, Archive, RotateCcw } from 'lucide-react';
import { cn } from '@/utils/cn';

interface VentureArchiveActionProps {
  ventureId: string;
  isAvailable: boolean;
  ventureTitle: string;
  onStatusChange: (isAvailable: boolean) => void;
}

export function VentureArchiveAction({ ventureId, isAvailable, ventureTitle, onStatusChange }: VentureArchiveActionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/ventures/${ventureId}/archive`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !isAvailable }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error?.message ?? 'Failed to update product status');
      }

      onStatusChange(data.data.isAvailable);
      setIsDialogOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const actionLabel = isAvailable ? 'Archive product' : 'Restore product';
  const ActionIcon = isAvailable ? Archive : RotateCcw;
  const actionDescription = isAvailable
    ? 'This will hide the product from the public catalogue and sitemap. All historical bookings, vouchers, and reviews will be preserved. The product can be restored at any time.'
    : 'This will make the product visible again in the public catalogue and sitemap. It will be immediately bookable if it has available slots.';

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setIsDialogOpen(true)}
        className={cn(
          'inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors',
          isAvailable
            ? 'border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300 dark:bg-amber-900/20 dark:hover:bg-amber-900/30'
            : 'border-green-300 text-green-700 bg-green-50 hover:bg-green-100 dark:border-green-700 dark:text-green-300 dark:bg-green-900/20 dark:hover:bg-green-900/30'
        )}
        disabled={isLoading}
      >
        <ActionIcon className="h-4 w-4" aria-hidden="true" />
        {actionLabel}
      </button>

      {/* Confirmation Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-neutral-900">
            <div className="flex items-center gap-3 mb-4">
              <div className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full',
                isAvailable ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
              )}>
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-heading text-lg font-bold text-gray-900 dark:text-white">
                {actionLabel}
              </h2>
            </div>

            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              <strong>{ventureTitle}</strong> — {actionDescription}
            </p>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="min-h-[44px] rounded-lg border border-neutral-300 px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-800"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAction}
                className={cn(
                  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition-colors',
                  isAvailable
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-green-600 hover:bg-green-700'
                )}
                disabled={isLoading}
              >
                {isLoading ? 'Processing...' : actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}