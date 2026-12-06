/**
 * Owner Financial Ledger — export helpers (CSV + multi-tab XLSX).
 *
 * CSV uses the existing dependency-free `generateCSV` from `./csv`.
 * XLSX uses `exceljs` (approved via CTO owner-ledger order).
 *
 * Numeric IDR cells are emitted as real numbers (not strings with "Rp") so
 * that SUM() / AVERAGE() formulas work immediately in Excel & Google Sheets.
 */

import type ExcelJS from 'exceljs';
import { generateCSV } from './csv';
import type { FinanceReport } from './financeLedger';

// ---------------------------------------------------------------------------
// CSV — single combined sheet (Summary + Transactions + By Activity stacked)
// ---------------------------------------------------------------------------

/**
 * Build a single-sheet CSV containing all three logical tables stacked with
 * section headers. Numeric cells are raw numbers (no currency symbols).
 */
export function buildLedgerCsv(report: FinanceReport): string {
  const lines: string[] = [];

  // --- Sheet 1: Summary ---
  lines.push('SUMMARY_NERACA');
  lines.push(
    generateCSV(report.byPeriod, [
      { key: 'key', header: 'Period' },
      { key: 'label', header: 'Label' },
      { key: 'totalBookings', header: 'Total Bookings' },
      { key: 'confirmedPaidPax', header: 'Confirmed/Paid Pax' },
      { key: 'grossRevenueIdr', header: 'Gross Revenue (IDR)' },
      { key: 'partnerCostIdr', header: 'Partner/COGS (IDR)' },
      { key: 'gatewayFeeIdr', header: 'Gateway Fees (IDR)' },
      { key: 'refundAmountIdr', header: 'Refunds/Adjustments (IDR)' },
      { key: 'netProfitIdr', header: 'Net Profit (IDR)' },
      { key: 'netMarginPct', header: 'Net Margin %' },
    ]),
  );
  // Totals row
  const t = report.totals;
  lines.push(
    generateCSV([t], [
      { key: 'key', header: 'Period' },
      { key: 'label', header: 'Label' },
      { key: 'totalBookings', header: 'Total Bookings' },
      { key: 'confirmedPaidPax', header: 'Confirmed/Paid Pax' },
      { key: 'grossRevenueIdr', header: 'Gross Revenue (IDR)' },
      { key: 'partnerCostIdr', header: 'Partner/COGS (IDR)' },
      { key: 'gatewayFeeIdr', header: 'Gateway Fees (IDR)' },
      { key: 'refundAmountIdr', header: 'Refunds/Adjustments (IDR)' },
      { key: 'netProfitIdr', header: 'Net Profit (IDR)' },
      { key: 'netMarginPct', header: 'Net Margin %' },
    ]),
  );

  lines.push('');
  lines.push('TRANSACTIONS_DETAIL');
  lines.push(
    generateCSV(report.ledger, [
      { key: 'bookingCode', header: 'Booking Code' },
      { key: 'bookingDate', header: 'Date' },
      { key: 'productTitle', header: 'Activity' },
      { key: 'paxCount', header: 'Pax' },
      { key: 'fulfillmentMode', header: 'Transfer Type' },
      { key: 'grossRevenueIdr', header: 'Gross (IDR)' },
      { key: 'partnerCostIdr', header: 'Partner Cost (IDR)' },
      { key: 'gatewayFeeIdr', header: 'Gateway Fee (IDR)' },
      { key: 'refundAmountIdr', header: 'Refund (IDR)' },
      { key: 'netProfitIdr', header: 'Net Profit (IDR)' },
      { key: 'paymentStatus', header: 'Status' },
      { key: 'lifecycleStatus', header: 'Lifecycle' },
    ]),
  );

  lines.push('');
  lines.push('BY_ACTIVITY');
  lines.push(
    generateCSV(report.byActivity, [
      { key: 'productTitle', header: 'Activity' },
      { key: 'ventureId', header: 'Venture ID' },
      { key: 'totalBookings', header: 'Total Bookings' },
      { key: 'confirmedPaidPax', header: 'Confirmed/Paid Pax' },
      { key: 'grossRevenueIdr', header: 'Gross Revenue (IDR)' },
      { key: 'partnerCostIdr', header: 'Partner/COGS (IDR)' },
      { key: 'gatewayFeeIdr', header: 'Gateway Fees (IDR)' },
      { key: 'refundAmountIdr', header: 'Refunds (IDR)' },
      { key: 'netProfitIdr', header: 'Net Profit (IDR)' },
      { key: 'netMarginPct', header: 'Net Margin %' },
    ]),
  );

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// XLSX — three tabs (Summary_Neraca, Transactions_Detail, By_Activity)
// ---------------------------------------------------------------------------

const IDR_NUM_FORMAT = '#,##0';
const PCT_NUM_FORMAT = '0.00"%"';

function styleHeaderRow(row: ExcelJS.Row): void {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF111827' },
  };
  row.alignment = { vertical: 'middle' };
}

/**
 * Build a multi-tab .xlsx workbook buffer.
 * Returns a Node Buffer (ExcelJS writes to a Buffer).
 */
export async function buildLedgerXlsx(report: FinanceReport): Promise<Buffer> {
  // Lazy-load exceljs so importing this module (e.g. for CSV) does not pull in
  // exceljs's ESM-only transitive deps, which Jest's jsdom env cannot parse.
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'BaliWild Owner Ledger';
  wb.created = new Date();

  // --- Sheet 1: Summary_Neraca ---
  const summary = wb.addWorksheet('Summary_Neraca');
  summary.columns = [
    { header: 'Period', key: 'key', width: 16 },
    { header: 'Label', key: 'label', width: 16 },
    { header: 'Total Bookings', key: 'totalBookings', width: 14 },
    { header: 'Confirmed/Paid Pax', key: 'confirmedPaidPax', width: 18 },
    { header: 'Gross Revenue (IDR)', key: 'grossRevenueIdr', width: 20 },
    { header: 'Partner/COGS (IDR)', key: 'partnerCostIdr', width: 20 },
    { header: 'Gateway Fees (IDR)', key: 'gatewayFeeIdr', width: 20 },
    { header: 'Refunds/Adjustments (IDR)', key: 'refundAmountIdr', width: 24 },
    { header: 'Net Profit (IDR)', key: 'netProfitIdr', width: 20 },
    { header: 'Net Margin %', key: 'netMarginPct', width: 14 },
  ];
  styleHeaderRow(summary.getRow(1));
  for (const r of report.byPeriod) {
    summary.addRow(r);
  }
  summary.addRow(report.totals);
  // Format numeric columns
  for (let i = 2; i <= summary.rowCount; i++) {
    const row = summary.getRow(i);
    row.getCell('totalBookings').numFmt = IDR_NUM_FORMAT;
    row.getCell('confirmedPaidPax').numFmt = IDR_NUM_FORMAT;
    row.getCell('grossRevenueIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('partnerCostIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('gatewayFeeIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('refundAmountIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('netProfitIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('netMarginPct').numFmt = PCT_NUM_FORMAT;
  }

  // --- Sheet 2: Transactions_Detail ---
  const tx = wb.addWorksheet('Transactions_Detail');
  tx.columns = [
    { header: 'Booking Code', key: 'bookingCode', width: 22 },
    { header: 'Date', key: 'bookingDate', width: 14 },
    { header: 'Activity', key: 'productTitle', width: 40 },
    { header: 'Pax', key: 'paxCount', width: 8 },
    { header: 'Transfer Type', key: 'fulfillmentMode', width: 18 },
    { header: 'Gross (IDR)', key: 'grossRevenueIdr', width: 18 },
    { header: 'Partner Cost (IDR)', key: 'partnerCostIdr', width: 18 },
    { header: 'Gateway Fee (IDR)', key: 'gatewayFeeIdr', width: 18 },
    { header: 'Refund (IDR)', key: 'refundAmountIdr', width: 16 },
    { header: 'Net Profit (IDR)', key: 'netProfitIdr', width: 18 },
    { header: 'Status', key: 'paymentStatus', width: 18 },
    { header: 'Lifecycle', key: 'lifecycleStatus', width: 18 },
  ];
  styleHeaderRow(tx.getRow(1));
  for (const r of report.ledger) {
    tx.addRow(r);
  }
  for (let i = 2; i <= tx.rowCount; i++) {
    const row = tx.getRow(i);
    row.getCell('paxCount').numFmt = IDR_NUM_FORMAT;
    row.getCell('grossRevenueIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('partnerCostIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('gatewayFeeIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('refundAmountIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('netProfitIdr').numFmt = IDR_NUM_FORMAT;
  }

  // --- Sheet 3: By_Activity ---
  const byAct = wb.addWorksheet('By_Activity');
  byAct.columns = [
    { header: 'Activity', key: 'productTitle', width: 40 },
    { header: 'Venture ID', key: 'ventureId', width: 24 },
    { header: 'Total Bookings', key: 'totalBookings', width: 14 },
    { header: 'Confirmed/Paid Pax', key: 'confirmedPaidPax', width: 18 },
    { header: 'Gross Revenue (IDR)', key: 'grossRevenueIdr', width: 20 },
    { header: 'Partner/COGS (IDR)', key: 'partnerCostIdr', width: 20 },
    { header: 'Gateway Fees (IDR)', key: 'gatewayFeeIdr', width: 20 },
    { header: 'Refunds (IDR)', key: 'refundAmountIdr', width: 16 },
    { header: 'Net Profit (IDR)', key: 'netProfitIdr', width: 20 },
    { header: 'Net Margin %', key: 'netMarginPct', width: 14 },
  ];
  styleHeaderRow(byAct.getRow(1));
  for (const r of report.byActivity) {
    byAct.addRow(r);
  }
  for (let i = 2; i <= byAct.rowCount; i++) {
    const row = byAct.getRow(i);
    row.getCell('totalBookings').numFmt = IDR_NUM_FORMAT;
    row.getCell('confirmedPaidPax').numFmt = IDR_NUM_FORMAT;
    row.getCell('grossRevenueIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('partnerCostIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('gatewayFeeIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('refundAmountIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('netProfitIdr').numFmt = IDR_NUM_FORMAT;
    row.getCell('netMarginPct').numFmt = PCT_NUM_FORMAT;
  }

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer);
}