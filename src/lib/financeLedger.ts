/**
 * Owner Financial & Balance Ledger — pure aggregation library.
 *
 * Computes transparent accounting figures from existing Booking, Payment,
 * Refund, and Vendor records WITHOUT any schema migration. All functions are
 * pure so they can be unit tested without a database.
 *
 * Accounting model (Zero-Commission, operational margin only):
 *   Gross Revenue      = sum of Booking.totalPrice for PAID/COMPLETED bookings
 *   Partner / COGS     = sum of Vendor commission (percentage or fixed) per booking
 *   Gateway Fees       = estimated from Payment.grossAmount (configurable bps)
 *   Refunds            = sum of Refund.amountIdr (PROCESSED) + feeIdr
 *   Net Profit         = Gross - COGS - Gateway Fees - Refunds
 *   Net Margin %       = Net Profit / Gross * 100 (0 when Gross is 0)
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type FinancePeriod = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export interface FinanceBookingInput {
  bookingCode: string;
  bookingDate: string; // YYYY-MM-DD (WITA)
  productTitle: string;
  ventureId: string;
  paxCount: number;
  adultsCount: number;
  kidsCount: number;
  youthCount: number;
  fulfillmentMode: string;
  totalPrice: number;
  paymentStatus: string;
  lifecycleStatus: string;
  /** Commission owed to the executing vendor for this booking (IDR). */
  partnerCostIdr: number;
  /** Refund amount already processed for this booking (IDR). */
  refundAmountIdr: number;
  /** Refund processing fee retained (IDR). */
  refundFeeIdr: number;
  /** Captured payment gross amount (IDR) — used for gateway fee estimate. */
  paymentGrossIdr: number;
}

export interface FinanceSummaryRow {
  /** Period key, e.g. "2026-12-06" (daily) or "2026-W49" (weekly). */
  key: string;
  /** Human label for the period. */
  label: string;
  totalBookings: number;
  confirmedPaidPax: number;
  grossRevenueIdr: number;
  partnerCostIdr: number;
  gatewayFeeIdr: number;
  refundAmountIdr: number;
  netProfitIdr: number;
  netMarginPct: number;
}

export interface FinanceActivityRow {
  ventureId: string;
  productTitle: string;
  totalBookings: number;
  confirmedPaidPax: number;
  grossRevenueIdr: number;
  partnerCostIdr: number;
  gatewayFeeIdr: number;
  refundAmountIdr: number;
  netProfitIdr: number;
  netMarginPct: number;
}

export interface FinanceLedgerRow {
  bookingCode: string;
  bookingDate: string;
  productTitle: string;
  paxCount: number;
  fulfillmentMode: string;
  grossRevenueIdr: number;
  partnerCostIdr: number;
  gatewayFeeIdr: number;
  refundAmountIdr: number;
  netProfitIdr: number;
  paymentStatus: string;
  lifecycleStatus: string;
}

export interface FinanceReport {
  period: FinancePeriod;
  fromDate: string | null;
  toDate: string | null;
  gatewayFeeBps: number;
  totals: FinanceSummaryRow;
  byPeriod: FinanceSummaryRow[];
  byActivity: FinanceActivityRow[];
  ledger: FinanceLedgerRow[];
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Default payment gateway fee estimate in basis points (2.9% + IDR 2,000 flat). */
export const DEFAULT_GATEWAY_FEE_BPS = 290;
export const DEFAULT_GATEWAY_FEE_FLAT_IDR = 2000;

/** A booking counts toward revenue when it is paid and not cancelled/refunded. */
const REVENUE_PAYMENT_STATUSES = new Set(['PAID', 'PARTIALLY_REFUNDED']);

// ---------------------------------------------------------------------------
// Date helpers (pure, WITA-agnostic — caller passes YYYY-MM-DD strings)
// ---------------------------------------------------------------------------

/** Return the Monday-based ISO week key, e.g. "2026-W49". */
export function isoWeekKey(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  // ISO week: Thursday determines the year.
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function monthKey(dateKey: string): string {
  return dateKey.slice(0, 7); // YYYY-MM
}

function yearKey(dateKey: string): string {
  return dateKey.slice(0, 4);
}

function periodKeyOf(dateKey: string, period: FinancePeriod): string {
  switch (period) {
    case 'daily':
      return dateKey;
    case 'weekly':
      return isoWeekKey(dateKey);
    case 'monthly':
      return monthKey(dateKey);
    case 'yearly':
      return yearKey(dateKey);
    case 'custom':
      return dateKey;
  }
}

function periodLabelOf(key: string, period: FinancePeriod): string {
  switch (period) {
    case 'daily':
    case 'custom':
      return key;
    case 'weekly':
      return key; // e.g. 2026-W49
    case 'monthly':
      return key; // e.g. 2026-12
    case 'yearly':
      return key;
  }
}

// ---------------------------------------------------------------------------
// Gateway fee estimation
// ---------------------------------------------------------------------------

export function estimateGatewayFee(
  grossAmountIdr: number,
  bps: number = DEFAULT_GATEWAY_FEE_BPS,
  flatIdr: number = DEFAULT_GATEWAY_FEE_FLAT_IDR,
): number {
  if (grossAmountIdr <= 0) return 0;
  return Math.round((grossAmountIdr * bps) / 10000) + flatIdr;
}

// ---------------------------------------------------------------------------
// Margin helper (zero-division safe)
// ---------------------------------------------------------------------------

export function netMarginPct(netProfitIdr: number, grossRevenueIdr: number): number {
  if (grossRevenueIdr <= 0) return 0;
  return Math.round((netProfitIdr / grossRevenueIdr) * 10000) / 100; // 2 dp
}

// ---------------------------------------------------------------------------
// Core aggregation
// ---------------------------------------------------------------------------

function emptySummaryRow(key: string, label: string, period: FinancePeriod): FinanceSummaryRow {
  void period;
  return {
    key,
    label,
    totalBookings: 0,
    confirmedPaidPax: 0,
    grossRevenueIdr: 0,
    partnerCostIdr: 0,
    gatewayFeeIdr: 0,
    refundAmountIdr: 0,
    netProfitIdr: 0,
    netMarginPct: 0,
  };
}

function addToSummary(row: FinanceSummaryRow, b: FinanceBookingInput, gatewayFeeBps: number, gatewayFlat: number): void {
  row.totalBookings += 1;
  row.confirmedPaidPax += b.paxCount;
  row.grossRevenueIdr += b.totalPrice;
  row.partnerCostIdr += b.partnerCostIdr;
  const gwFee = estimateGatewayFee(b.paymentGrossIdr, gatewayFeeBps, gatewayFlat);
  row.gatewayFeeIdr += gwFee;
  row.refundAmountIdr += b.refundAmountIdr + b.refundFeeIdr;
}

function finaliseSummary(row: FinanceSummaryRow): FinanceSummaryRow {
  row.netProfitIdr =
    row.grossRevenueIdr - row.partnerCostIdr - row.gatewayFeeIdr - row.refundAmountIdr;
  row.netMarginPct = netMarginPct(row.netProfitIdr, row.grossRevenueIdr);
  return row;
}

/** Filter to revenue-contributing bookings (paid, not cancelled). */
function isRevenueBooking(b: FinanceBookingInput): boolean {
  if (!REVENUE_PAYMENT_STATUSES.has(b.paymentStatus)) return false;
  if (b.lifecycleStatus === 'CANCELLED' || b.lifecycleStatus === 'NO_SHOW') return false;
  return true;
}

export interface BuildReportOptions {
  period: FinancePeriod;
  fromDate?: string | null;
  toDate?: string | null;
  gatewayFeeBps?: number;
  gatewayFeeFlatIdr?: number;
}

/**
 * Build a full finance report from raw booking inputs.
 * Pure — no I/O.
 */
export function buildFinanceReport(
  bookings: FinanceBookingInput[],
  options: BuildReportOptions,
): FinanceReport {
  const period = options.period;
  const gatewayFeeBps = options.gatewayFeeBps ?? DEFAULT_GATEWAY_FEE_BPS;
  const gatewayFlat = options.gatewayFeeFlatIdr ?? DEFAULT_GATEWAY_FEE_FLAT_IDR;

  const inRange = (b: FinanceBookingInput): boolean => {
    if (options.fromDate && b.bookingDate < options.fromDate) return false;
    if (options.toDate && b.bookingDate > options.toDate) return false;
    return true;
  };

  const revenueBookings = bookings.filter((b) => isRevenueBooking(b) && inRange(b));

  // --- by period ---
  const periodMap = new Map<string, FinanceSummaryRow>();
  for (const b of revenueBookings) {
    const key = periodKeyOf(b.bookingDate, period);
    const label = periodLabelOf(key, period);
    let row = periodMap.get(key);
    if (!row) {
      row = emptySummaryRow(key, label, period);
      periodMap.set(key, row);
    }
    addToSummary(row, b, gatewayFeeBps, gatewayFlat);
  }
  const byPeriod = [...periodMap.values()]
    .map(finaliseSummary)
    .sort((a, b) => (a.key < b.key ? 1 : -1));

  // --- by activity ---
  const activityMap = new Map<string, FinanceActivityRow>();
  for (const b of revenueBookings) {
    let row = activityMap.get(b.ventureId);
    if (!row) {
      row = {
        ventureId: b.ventureId,
        productTitle: b.productTitle,
        totalBookings: 0,
        confirmedPaidPax: 0,
        grossRevenueIdr: 0,
        partnerCostIdr: 0,
        gatewayFeeIdr: 0,
        refundAmountIdr: 0,
        netProfitIdr: 0,
        netMarginPct: 0,
      };
      activityMap.set(b.ventureId, row);
    }
    row.totalBookings += 1;
    row.confirmedPaidPax += b.paxCount;
    row.grossRevenueIdr += b.totalPrice;
    row.partnerCostIdr += b.partnerCostIdr;
    row.gatewayFeeIdr += estimateGatewayFee(b.paymentGrossIdr, gatewayFeeBps, gatewayFlat);
    row.refundAmountIdr += b.refundAmountIdr + b.refundFeeIdr;
  }
  const byActivity = [...activityMap.values()]
    .map((r) => {
      r.netProfitIdr = r.grossRevenueIdr - r.partnerCostIdr - r.gatewayFeeIdr - r.refundAmountIdr;
      r.netMarginPct = netMarginPct(r.netProfitIdr, r.grossRevenueIdr);
      return r;
    })
    .sort((a, b) => b.netProfitIdr - a.netProfitIdr);

  // --- ledger (itemised) ---
  const ledger: FinanceLedgerRow[] = revenueBookings
    .slice()
    .sort((a, b) => (a.bookingDate < b.bookingDate ? 1 : -1))
    .map((b) => {
      const gwFee = estimateGatewayFee(b.paymentGrossIdr, gatewayFeeBps, gatewayFlat);
      const netProfit =
        b.totalPrice - b.partnerCostIdr - gwFee - (b.refundAmountIdr + b.refundFeeIdr);
      return {
        bookingCode: b.bookingCode,
        bookingDate: b.bookingDate,
        productTitle: b.productTitle,
        paxCount: b.paxCount,
        fulfillmentMode: b.fulfillmentMode,
        grossRevenueIdr: b.totalPrice,
        partnerCostIdr: b.partnerCostIdr,
        gatewayFeeIdr: gwFee,
        refundAmountIdr: b.refundAmountIdr + b.refundFeeIdr,
        netProfitIdr: netProfit,
        paymentStatus: b.paymentStatus,
        lifecycleStatus: b.lifecycleStatus,
      };
    });

  // --- totals ---
  const totalsRow = emptySummaryRow('TOTAL', 'TOTAL', period);
  for (const b of revenueBookings) {
    addToSummary(totalsRow, b, gatewayFeeBps, gatewayFlat);
  }
  const totals = finaliseSummary(totalsRow);

  return {
    period,
    fromDate: options.fromDate ?? null,
    toDate: options.toDate ?? null,
    gatewayFeeBps,
    totals,
    byPeriod,
    byActivity,
    ledger,
  };
}