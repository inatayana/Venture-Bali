'use client';

/** Downloads the current catalogue as CSV through the guarded admin endpoint. */
export function ExportVenturesButton() {
  return (
    <a
      href="/api/admin/ventures/export"
      download="baliwild-ventures.csv"
      className="inline-flex min-h-[44px] items-center rounded-lg border border-neutral-300 px-4 text-sm font-medium text-neutral-800 hover:bg-neutral-50 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
    >
      Export CSV
    </a>
  );
}
