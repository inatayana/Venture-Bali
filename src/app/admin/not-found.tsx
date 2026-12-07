import Link from 'next/link';

export default function AdminNotFound() {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-neutral-200 bg-white p-6 text-center dark:border-white/10 dark:bg-neutral-900">
      <h1 className="font-heading text-xl font-bold text-neutral-900 dark:text-white">
        Operator page not found
      </h1>
      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
        The menu link may be outdated, or this tool is not enabled for your role.
      </p>
      <Link
        href="/admin"
        className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-brand-ink px-5 text-sm font-semibold text-white"
      >
        Back to dashboard
      </Link>
    </section>
  );
}
