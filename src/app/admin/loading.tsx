export default function AdminLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading operator console">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-neutral-200 dark:bg-white/10" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-24 animate-pulse rounded-xl bg-neutral-200 dark:bg-white/10" />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-xl bg-neutral-200 dark:bg-white/10" />
    </div>
  );
}
