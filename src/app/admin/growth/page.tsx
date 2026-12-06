import { getGrowthOverview } from '@/lib/growthOverview';
import { GrowthImportPanel } from '@/components/admin/GrowthImportPanel';

export const dynamic = 'force-dynamic';

const formatNumber = (value: number): string => new Intl.NumberFormat('id-ID').format(value);
const formatPct = (value: number): string => `${(value * 100).toFixed(1)}%`;

function MetricCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tabular-nums text-neutral-900 dark:text-white">{value}</p>
      {hint ? <p className="mt-1 text-xs text-neutral-500">{hint}</p> : null}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  OK: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  DUE: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  DECAYING: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export default async function AdminGrowthPage() {
  const overview = await getGrowthOverview();
  const { metrics, search, refreshQueue, orphans, cannibalization } = overview;
  const hasSearch = search.totals.impressions > 0 || search.totals.pages > 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Growth</h1>
        <p className="mt-1 text-sm text-neutral-500">
          KPI dari data tersimpan + performa pencarian yang diimpor. Tidak ada angka yang diperkirakan.
        </p>
        <p className="mt-1 text-xs text-neutral-400">
          Diperbarui {new Date(overview.generatedAt).toLocaleString('id-ID')}
        </p>
      </header>

      <GrowthImportPanel />

      <section aria-labelledby="search-heading" className="space-y-3">
        <h2 id="search-heading" className="text-lg font-semibold text-neutral-900 dark:text-white">
          Search performance
        </h2>
        {hasSearch ? (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <MetricCard label="Impressions" value={formatNumber(search.totals.impressions)} />
              <MetricCard label="Clicks" value={formatNumber(search.totals.clicks)} />
              <MetricCard label="CTR" value={formatPct(search.totals.ctr)} />
              <MetricCard label="Avg position" value={search.totals.position.toFixed(1)} />
            </div>
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900">
              <table className="w-full text-left text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500 dark:bg-white/5">
                  <tr>
                    <th className="px-4 py-2">Top page</th>
                    <th className="px-4 py-2 text-right">Impr.</th>
                    <th className="px-4 py-2 text-right">Clicks</th>
                    <th className="px-4 py-2 text-right">CTR</th>
                    <th className="px-4 py-2 text-right">Pos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
                  {search.topPages.map((page) => (
                    <tr key={page.url}>
                      <td className="max-w-[280px] truncate px-4 py-2 text-neutral-800 dark:text-neutral-200">{page.url}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{formatNumber(page.impressions)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{formatNumber(page.clicks)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{formatPct(page.ctr)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{page.position.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500 dark:border-white/20">
            Belum ada data pencarian. Impor baris GSC/GA4 di atas untuk mengaktifkan ringkasan ini.
          </p>
        )}
      </section>

      <section aria-labelledby="refresh-heading" className="space-y-3">
        <h2 id="refresh-heading" className="text-lg font-semibold text-neutral-900 dark:text-white">
          Refresh queue
        </h2>
        {refreshQueue.length === 0 ? (
          <p className="text-sm text-neutral-500">Belum ada artikel terbit.</p>
        ) : (
          <ul className="space-y-2">
            {refreshQueue.map((entry) => (
              <li
                key={entry.url}
                className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-2 dark:border-white/10 dark:bg-neutral-900"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-200">{entry.title}</p>
                  <p className="text-xs text-neutral-500">{entry.reason}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs tabular-nums text-neutral-500">decay {entry.decayScore}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLES[entry.status]}`}>
                    {entry.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="audit-heading" className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
          <h2 id="audit-heading" className="text-sm font-semibold text-neutral-900 dark:text-white">
            Orphan pages
          </h2>
          {orphans.length === 0 ? (
            <p className="mt-2 text-xs text-neutral-500">Semua halaman punya tautan masuk.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-xs text-neutral-600 dark:text-neutral-300">
              {orphans.slice(0, 20).map((url) => (
                <li key={url} className="truncate">{url}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">Cannibalisation</h2>
          {cannibalization.length === 0 ? (
            <p className="mt-2 text-xs text-neutral-500">Tidak ada keyword yang dibidik dua URL.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-xs text-neutral-600 dark:text-neutral-300">
              {cannibalization.slice(0, 20).map((group) => (
                <li key={group.keyword}>
                  <p className="font-semibold text-neutral-800 dark:text-neutral-200">{group.keyword}</p>
                  <p className="truncate">{group.urls.join(' · ')}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="conversion-heading" className="space-y-3">
        <h2 id="conversion-heading" className="text-lg font-semibold text-neutral-900 dark:text-white">
          Konversi
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <MetricCard label="Booking" value={formatNumber(metrics.conversion.bookings)} />
          <MetricCard label="Booking 30 hari" value={formatNumber(metrics.conversion.bookingsLast30Days)} />
          <MetricCard label="Lunas" value={formatNumber(metrics.conversion.paidBookings)} />
          <MetricCard label="Lunas 30 hari" value={formatNumber(metrics.conversion.paidBookingsLast30Days)} />
          <MetricCard
            label="Pendapatan lunas"
            value={`Rp${formatNumber(metrics.conversion.paidRevenueIdr)}`}
            hint="IDR, dari Payment grossAmount"
          />
        </div>
      </section>

      <section aria-labelledby="content-heading" className="space-y-3">
        <h2 id="content-heading" className="text-lg font-semibold text-neutral-900 dark:text-white">
          Konten &amp; kepercayaan
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <MetricCard label="Produk" value={formatNumber(metrics.catalogue.ventures)} />
          <MetricCard
            label="Artikel terbit"
            value={formatNumber(metrics.catalogue.publishedArticles)}
            hint={`dari ${formatNumber(metrics.catalogue.totalArticles)} total`}
          />
          <MetricCard label="Artikel 30 hari" value={formatNumber(metrics.catalogue.articlesLast30Days)} />
          <MetricCard label="Review disetujui" value={formatNumber(metrics.catalogue.approvedReviews)} />
        </div>
      </section>
    </div>
  );
}