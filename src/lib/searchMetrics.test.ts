import { summarizeSearchMetrics } from './searchMetrics';

const rows = [
  { url: 'https://baliwild.com/blog/a', date: '2026-11-01', source: 'GSC', impressions: 1000, clicks: 50, ctr: 0.05, position: 10 },
  { url: 'https://baliwild.com/blog/a', date: '2026-11-02', source: 'GSC', impressions: 500, clicks: 10, ctr: 0.02, position: 20 },
  { url: 'https://baliwild.com/blog/b', date: '2026-11-01', source: 'GSC', impressions: 200, clicks: 0, ctr: 0, position: 30 },
];

describe('summarizeSearchMetrics', () => {
  it('aggregates totals and computes CTR/position from real rows', () => {
    const summary = summarizeSearchMetrics(rows);
    expect(summary.totals.impressions).toBe(1700);
    expect(summary.totals.clicks).toBe(60);
    expect(summary.totals.ctr).toBeCloseTo(60 / 1700, 5);
    expect(summary.totals.pages).toBe(2);
  });

  it('ranks top pages by impressions', () => {
    const summary = summarizeSearchMetrics(rows);
    expect(summary.topPages[0].url).toBe('https://baliwild.com/blog/a');
    expect(summary.topPages[0].impressions).toBe(1500);
  });

  it('breaks totals down by source', () => {
    const summary = summarizeSearchMetrics(rows);
    expect(summary.bySource.GSC.impressions).toBe(1700);
  });
});