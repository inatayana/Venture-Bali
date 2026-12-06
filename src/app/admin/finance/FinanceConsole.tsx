'use client';

import { useCallback, useMemo, useState } from 'react';
import { formatPrice } from '@/lib/i18n';
import type { FinancePeriod, FinanceReport } from '@/lib/financeLedger';

const PERIODS: { value: FinancePeriod; label: string }[] = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
  { value: 'yearly', label: 'Tahunan' },
  { value: 'custom', label: 'Custom' },
];

const MODE_LABELS: Record<string, string> = {
  SELF_DRIVE: 'Self Drive',
  SHARED_TRANSFER: 'Shared Transfer',
  PRIVATE_TRANSFER: 'Private Transfer',
};

function SummaryCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        accent ? 'border-amber-200 bg-amber-50' : 'border-gray-100 bg-white'
      }`}
    >
      <p className="text-xs uppercase tracking-wider text-gray-600">{label}</p>
      <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-gray-900">{value}</p>
    </div>
  );
}

export default function FinanceConsole({ initialReport }: { initialReport: FinanceReport }) {
  const [report, setReport] = useState<FinanceReport>(initialReport);
  const [period, setPeriod] = useState<FinancePeriod>(initialReport.period);
  const [from, setFrom] = useState<string>(initialReport.fromDate ?? '');
  const [to, setTo] = useState<string>(initialReport.toDate ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (nextPeriod: FinancePeriod, nextFrom: string, nextTo: string) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ period: nextPeriod });
        if (nextFrom) params.set('from', nextFrom);
        if (nextTo) params.set('to', nextTo);
        const res = await fetch(`/api/admin/finance?${params.toString()}`);
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error?.message ?? 'Failed to load');
        }
        setReport(json.data as FinanceReport);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const onPeriodChange = (p: FinancePeriod) => {
    setPeriod(p);
    void load(p, from, to);
  };

  const exportUrl = useCallback(
    (format: 'csv' | 'xlsx') => {
      const params = new URLSearchParams({ period, format });
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      return `/api/admin/finance/export?${params.toString()}`;
    },
    [period, from, to],
  );

  const totals = report.totals;
  const marginColor = useMemo(() => {
    if (totals.netMarginPct >= 20) return 'text-green-700';
    if (totals.netMarginPct >= 10) return 'text-amber-700';
    return 'text-red-700';
  }, [totals.netMarginPct]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Owner Finance</h1>
          <p className="mt-1 text-sm text-gray-500">
            Laba bersih operasional · zero-commission · PT Natayana Bali Tours
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={exportUrl('csv')}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Export CSV
          </a>
          <a
            href={exportUrl('xlsx')}
            className="rounded-lg bg-amber-400 px-3 py-2 text-sm font-semibold text-gray-900 hover:bg-amber-300"
          >
            Export Excel (.xlsx)
          </a>
        </div>
      </header>

      {/* Period selector */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => onPeriodChange(p.value)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                period === p.value
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
          <label className="flex items-center gap-1 text-xs text-gray-500">
            From
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded border border-gray-200 px-2 py-1 text-sm"
            />
          </label>
          <label className="flex items-center gap-1 text-xs text-gray-500">
            To
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded border border-gray-200 px-2 py-1 text-sm"
            />
          </label>
          <button
            type="button"
            onClick={() => void load(period, from, to)}
            disabled={loading}
            className="rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Apply'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total Bookings" value={String(totals.totalBookings)} />
        <SummaryCard label="Confirmed / Paid Pax" value={String(totals.confirmedPaidPax)} />
        <SummaryCard label="Gross Revenue" value={formatPrice(totals.grossRevenueIdr)} />
        <SummaryCard label="Partner / COGS" value={formatPrice(totals.partnerCostIdr)} />
        <SummaryCard label="Gateway Fees" value={formatPrice(totals.gatewayFeeIdr)} />
        <SummaryCard label="Refunds / Adjustments" value={formatPrice(totals.refundAmountIdr)} />
        <SummaryCard label="Net Profit (Laba Bersih)" value={formatPrice(totals.netProfitIdr)} accent />
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs uppercase tracking-wider text-gray-600">Net Margin %</p>
          <p className={`mt-1 font-heading text-2xl font-bold tabular-nums ${marginColor}`}>
            {totals.netMarginPct.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* By period table */}
      <section className="rounded-xl border border-gray-100 bg-white p-4">
        <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-gray-700">
          Neraca per periode
        </h2>
        {report.byPeriod.length === 0 ? (
          <div className="mt-3 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
            Belum ada booking pada periode ini.
          </div>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wider text-gray-500">
                  <th className="py-2 pr-2">Periode</th>
                  <th className="py-2 pr-2 text-right">Bookings</th>
                  <th className="py-2 pr-2 text-right">Pax</th>
                  <th className="py-2 pr-2 text-right">Gross</th>
                  <th className="py-2 pr-2 text-right">COGS</th>
                  <th className="py-2 pr-2 text-right">Gateway</th>
                  <th className="py-2 pr-2 text-right">Refund</th>
                  <th className="py-2 pr-2 text-right">Net Profit</th>
                  <th className="py-2 text-right">Margin %</th>
                </tr>
              </thead>
              <tbody>
                {report.byPeriod.map((r) => (
                  <tr key={r.key} className="border-b border-gray-50 last:border-0">
                    <td className="py-2 pr-2 tabular-nums text-gray-700">{r.label}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-gray-500">{r.totalBookings}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-gray-500">{r.confirmedPaidPax}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-gray-900">{formatPrice(r.grossRevenueIdr)}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-gray-500">{formatPrice(r.partnerCostIdr)}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-gray-500">{formatPrice(r.gatewayFeeIdr)}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-gray-500">{formatPrice(r.refundAmountIdr)}</td>
                    <td className="py-2 pr-2 text-right font-semibold tabular-nums text-gray-900">{formatPrice(r.netProfitIdr)}</td>
                    <td className="py-2 text-right tabular-nums text-gray-700">{r.netMarginPct.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* By activity + ledger */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-100 bg-white p-4">
          <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-gray-700">
            Per aktivitas
          </h2>
          {report.byActivity.length === 0 ? (
            <div className="mt-3 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
              Belum ada data.
            </div>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wider text-gray-500">
                    <th className="py-2 pr-2">Aktivitas</th>
                    <th className="py-2 pr-2 text-right">Bookings</th>
                    <th className="py-2 pr-2 text-right">Gross</th>
                    <th className="py-2 text-right">Net Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byActivity.map((r) => (
                    <tr key={r.ventureId} className="border-b border-gray-50 last:border-0">
                      <td className="py-2 pr-2 text-gray-700">{r.productTitle}</td>
                      <td className="py-2 pr-2 text-right tabular-nums text-gray-500">{r.totalBookings}</td>
                      <td className="py-2 pr-2 text-right tabular-nums text-gray-900">{formatPrice(r.grossRevenueIdr)}</td>
                      <td className="py-2 text-right font-semibold tabular-nums text-gray-900">{formatPrice(r.netProfitIdr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-4">
          <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-gray-700">
            Ledger transaksi ({report.ledger.length})
          </h2>
          {report.ledger.length === 0 ? (
            <div className="mt-3 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
              Belum ada transaksi.
            </div>
          ) : (
            <div className="mt-2 max-h-96 overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wider text-gray-500">
                    <th className="py-2 pr-2">Booking</th>
                    <th className="py-2 pr-2">Tanggal</th>
                    <th className="py-2 pr-2">Aktivitas</th>
                    <th className="py-2 pr-2 text-right">Pax</th>
                    <th className="py-2 pr-2">Mode</th>
                    <th className="py-2 pr-2 text-right">Net Profit</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.ledger.map((r) => (
                    <tr key={r.bookingCode} className="border-b border-gray-50 last:border-0">
                      <td className="py-2 pr-2 font-mono text-xs text-gray-700">{r.bookingCode}</td>
                      <td className="py-2 pr-2 tabular-nums text-gray-500">{r.bookingDate}</td>
                      <td className="py-2 pr-2 text-gray-700">{r.productTitle}</td>
                      <td className="py-2 pr-2 text-right tabular-nums text-gray-500">{r.paxCount}</td>
                      <td className="py-2 pr-2 text-xs text-gray-500">{MODE_LABELS[r.fulfillmentMode] ?? r.fulfillmentMode}</td>
                      <td className="py-2 pr-2 text-right font-semibold tabular-nums text-gray-900">{formatPrice(r.netProfitIdr)}</td>
                      <td className="py-2 text-right text-xs text-gray-500">{r.paymentStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}