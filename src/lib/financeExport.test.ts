import { buildLedgerCsv } from './financeExport';
import { buildFinanceReport, type FinanceBookingInput } from './financeLedger';

function booking(overrides: Partial<FinanceBookingInput> = {}): FinanceBookingInput {
  return {
    bookingCode: 'BK-TEST',
    bookingDate: '2026-12-06',
    productTitle: 'River Tubing',
    ventureId: 'v1',
    paxCount: 2,
    adultsCount: 2,
    kidsCount: 0,
    youthCount: 0,
    fulfillmentMode: 'SELF_DRIVE',
    totalPrice: 400000,
    paymentStatus: 'PAID',
    lifecycleStatus: 'COMPLETED',
    partnerCostIdr: 100000,
    refundAmountIdr: 0,
    refundFeeIdr: 0,
    paymentGrossIdr: 400000,
    ...overrides,
  };
}

describe('financeExport — CSV', () => {
  it('produces a CSV with all three sections', () => {
    const report = buildFinanceReport([booking()], { period: 'monthly' });
    const csv = buildLedgerCsv(report);
    expect(csv).toContain('SUMMARY_NERACA');
    expect(csv).toContain('TRANSACTIONS_DETAIL');
    expect(csv).toContain('BY_ACTIVITY');
  });

  it('emits raw numeric IDR values (no currency symbols)', () => {
    const report = buildFinanceReport([booking()], { period: 'monthly' });
    const csv = buildLedgerCsv(report);
    // Gross 400000 should appear as a bare number, not "Rp 400.000"
    expect(csv).toContain('400000');
    expect(csv).not.toContain('Rp');
  });

  it('includes booking code in transactions section', () => {
    const report = buildFinanceReport([booking({ bookingCode: 'BK-XYZ' })], { period: 'monthly' });
    const csv = buildLedgerCsv(report);
    expect(csv).toContain('BK-XYZ');
  });

  it('handles empty report gracefully', () => {
    const report = buildFinanceReport([], { period: 'monthly' });
    const csv = buildLedgerCsv(report);
    expect(csv).toContain('SUMMARY_NERACA');
    // Totals row present with zeros
    expect(csv).toContain('TOTAL');
  });
});