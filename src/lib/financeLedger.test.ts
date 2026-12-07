import {
  buildFinanceReport,
  estimateGatewayFee,
  isoWeekKey,
  netMarginPct,
  DEFAULT_GATEWAY_FEE_BPS,
  DEFAULT_GATEWAY_FEE_FLAT_IDR,
  type FinanceBookingInput,
} from './financeLedger';
import { computePartnerCost } from './financeLoader';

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

describe('financeLedger — pure helpers', () => {
  describe('netMarginPct', () => {
    it('returns 0 when gross is 0 (zero-division safety)', () => {
      expect(netMarginPct(50000, 0)).toBe(0);
    });
    it('computes percentage to 2 dp', () => {
      expect(netMarginPct(25000, 100000)).toBe(25);
      expect(netMarginPct(1, 3)).toBe(33.33);
    });
    it('handles negative profit', () => {
      expect(netMarginPct(-10000, 100000)).toBe(-10);
    });
  });

  describe('estimateGatewayFee', () => {
    it('returns 0 for non-positive gross', () => {
      expect(estimateGatewayFee(0)).toBe(0);
      expect(estimateGatewayFee(-100)).toBe(0);
    });
    it('applies bps + flat fee', () => {
      // 400000 * 2.9% + 2000 = 11600 + 2000 = 13600
      expect(estimateGatewayFee(400000)).toBe(13600);
    });
    it('respects custom bps and flat', () => {
      expect(estimateGatewayFee(100000, 0, 0)).toBe(0);
      expect(estimateGatewayFee(100000, 1000, 500)).toBe(10500);
    });
    it('uses documented defaults', () => {
      expect(DEFAULT_GATEWAY_FEE_BPS).toBe(290);
      expect(DEFAULT_GATEWAY_FEE_FLAT_IDR).toBe(2000);
    });
  });

  describe('computePartnerCost', () => {
    it('returns 0 when commissionValue is null', () => {
      expect(computePartnerCost(400000, 'PERCENTAGE', null)).toBe(0);
    });
    it('computes percentage commission', () => {
      expect(computePartnerCost(400000, 'PERCENTAGE', 30)).toBe(120000);
    });
    it('computes fixed commission', () => {
      expect(computePartnerCost(400000, 'FIXED', 50000)).toBe(50000);
    });
    it('defaults to percentage when type is null', () => {
      expect(computePartnerCost(400000, null, 25)).toBe(100000);
    });
  });

  describe('isoWeekKey', () => {
    it('computes ISO week', () => {
      expect(isoWeekKey('2026-12-06')).toBe('2026-W49');
      expect(isoWeekKey('2026-01-01')).toBe('2026-W01');
    });
  });
});

describe('buildFinanceReport — aggregation', () => {
  it('returns zeroed totals for empty input', () => {
    const report = buildFinanceReport([], { period: 'monthly' });
    expect(report.totals.grossRevenueIdr).toBe(0);
    expect(report.totals.netProfitIdr).toBe(0);
    expect(report.totals.netMarginPct).toBe(0);
    expect(report.byPeriod).toEqual([]);
    expect(report.byActivity).toEqual([]);
    expect(report.ledger).toEqual([]);
  });

  it('aggregates a single paid booking correctly', () => {
    const report = buildFinanceReport([booking()], { period: 'monthly' });
    const t = report.totals;
    expect(t.totalBookings).toBe(1);
    expect(t.confirmedPaidPax).toBe(2);
    expect(t.grossRevenueIdr).toBe(400000);
    expect(t.partnerCostIdr).toBe(100000);
    // gateway = 400000*2.9% + 2000 = 13600
    expect(t.gatewayFeeIdr).toBe(13600);
    // net = 400000 - 100000 - 13600 - 0 = 286400
    expect(t.netProfitIdr).toBe(286400);
    // margin = 286400/400000 = 71.6%
    expect(t.netMarginPct).toBe(71.6);
  });

  it('excludes non-revenue bookings (pending, cancelled, no-show)', () => {
    const bookings = [
      booking({ bookingCode: 'A', paymentStatus: 'PAID' }),
      booking({ bookingCode: 'B', paymentStatus: 'PENDING' }),
      booking({ bookingCode: 'C', paymentStatus: 'PAID', lifecycleStatus: 'CANCELLED' }),
      booking({ bookingCode: 'D', paymentStatus: 'PAID', lifecycleStatus: 'NO_SHOW' }),
      booking({ bookingCode: 'E', paymentStatus: 'CANCELLED' }),
      booking({ bookingCode: 'F', paymentStatus: 'FAILED' }),
    ];
    const report = buildFinanceReport(bookings, { period: 'monthly' });
    expect(report.totals.totalBookings).toBe(1);
    expect(report.ledger).toHaveLength(1);
    expect(report.ledger[0].bookingCode).toBe('A');
  });

  it('includes PARTIALLY_REFUNDED bookings and subtracts refunds', () => {
    const report = buildFinanceReport(
      [
        booking({
          paymentStatus: 'PARTIALLY_REFUNDED',
          totalPrice: 400000,
          refundAmountIdr: 50000,
          refundFeeIdr: 10000,
        }),
      ],
      { period: 'monthly' },
    );
    expect(report.totals.totalBookings).toBe(1);
    expect(report.totals.refundAmountIdr).toBe(60000);
    // net = 400000 - 100000 - 13600 - 60000 = 226400
    expect(report.totals.netProfitIdr).toBe(226400);
  });

  it('respects date range (from/to)', () => {
    const bookings = [
      booking({ bookingCode: 'JAN', bookingDate: '2026-01-15' }),
      booking({ bookingCode: 'JUN', bookingDate: '2026-06-15' }),
      booking({ bookingCode: 'DEC', bookingDate: '2026-12-15' }),
    ];
    const report = buildFinanceReport(bookings, {
      period: 'monthly',
      fromDate: '2026-06-01',
      toDate: '2026-06-30',
    });
    expect(report.totals.totalBookings).toBe(1);
    expect(report.ledger[0].bookingCode).toBe('JUN');
  });

  describe('period segmentation', () => {
    const bookings = [
      booking({ bookingCode: 'D1', bookingDate: '2026-12-01' }),
      booking({ bookingCode: 'D2', bookingDate: '2026-12-01' }),
      booking({ bookingCode: 'D3', bookingDate: '2026-12-02' }),
    ];

    it('daily', () => {
      const r = buildFinanceReport(bookings, { period: 'daily' });
      expect(r.byPeriod).toHaveLength(2);
      expect(r.byPeriod.map((x) => x.key)).toEqual(['2026-12-02', '2026-12-01']);
    });

    it('weekly', () => {
      const r = buildFinanceReport(bookings, { period: 'weekly' });
      expect(r.byPeriod).toHaveLength(1);
      expect(r.byPeriod[0].key).toBe('2026-W49');
      expect(r.byPeriod[0].totalBookings).toBe(3);
    });

    it('monthly', () => {
      const r = buildFinanceReport(bookings, { period: 'monthly' });
      expect(r.byPeriod).toHaveLength(1);
      expect(r.byPeriod[0].key).toBe('2026-12');
      expect(r.byPeriod[0].totalBookings).toBe(3);
    });

    it('yearly', () => {
      const r = buildFinanceReport(bookings, { period: 'yearly' });
      expect(r.byPeriod).toHaveLength(1);
      expect(r.byPeriod[0].key).toBe('2026');
      expect(r.byPeriod[0].totalBookings).toBe(3);
    });
  });

  it('groups by activity and sorts by net profit desc', () => {
    const bookings = [
      booking({ ventureId: 'v1', productTitle: 'Tubing', totalPrice: 400000, partnerCostIdr: 100000 }),
      booking({ ventureId: 'v2', productTitle: 'ATV', totalPrice: 600000, partnerCostIdr: 100000 }),
    ];
    const r = buildFinanceReport(bookings, { period: 'monthly' });
    expect(r.byActivity).toHaveLength(2);
    // ATV has higher net profit => first
    expect(r.byActivity[0].productTitle).toBe('ATV');
    expect(r.byActivity[1].productTitle).toBe('Tubing');
  });

  it('computes ledger net profit per row', () => {
    const r = buildFinanceReport([booking()], { period: 'monthly' });
    expect(r.ledger[0].netProfitIdr).toBe(286400);
  });
});