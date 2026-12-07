import { loadFinanceBookings } from '@/lib/financeLoader';
import { buildFinanceReport, type FinancePeriod } from '@/lib/financeLedger';
import FinanceConsole from './FinanceConsole';

export const dynamic = 'force-dynamic';

export default async function FinancePage() {
  // Default view: monthly, current year to date.
  const now = new Date();
  const yearStart = `${now.getUTCFullYear()}-01-01`;
  const today = now.toISOString().slice(0, 10);

  let report;
  try {
    const bookings = await loadFinanceBookings(yearStart, today);
    report = buildFinanceReport(bookings, {
      period: 'monthly' as FinancePeriod,
      fromDate: yearStart,
      toDate: today,
    });
  } catch (error) {
    console.error('Finance page load failed:', error);
    report = buildFinanceReport([], { period: 'monthly', fromDate: null, toDate: null });
  }

  return <FinanceConsole initialReport={report} />;
}