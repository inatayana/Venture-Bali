'use client';

import { useEffect } from 'react';

interface AdminErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminError({ error, reset }: AdminErrorProps) {
  useEffect(() => {
    console.error('Operator console error:', error);
  }, [error]);

  return (
    <section role="alert" className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/40 dark:bg-red-950/30">
      <h1 className="font-heading text-xl font-bold text-red-900 dark:text-red-200">
        This view could not be loaded
      </h1>
      <p className="mt-2 text-sm text-red-800 dark:text-red-300">
        The data source may be temporarily unavailable. Your other operator tools are unaffected.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 min-h-[44px] rounded-lg bg-brand-ink px-5 text-sm font-semibold text-white"
      >
        Try again
      </button>
    </section>
  );
}
