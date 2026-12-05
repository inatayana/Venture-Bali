import {
  computeDecayScore,
  refreshIntervalDays,
  nextRefreshDate,
  decayStatus,
} from './contentDecay';

describe('refreshIntervalDays', () => {
  it('matches the playbook intervals', () => {
    expect(refreshIntervalDays('PRODUCT')).toBe(90);
    expect(refreshIntervalDays('CATEGORY')).toBe(60);
    expect(refreshIntervalDays('ARTICLE')).toBe(180);
    expect(refreshIntervalDays('LEGAL')).toBe(180);
  });
});

describe('computeDecayScore', () => {
  it('is 0 for fresh content with no negative signals', () => {
    expect(computeDecayScore({ daysSinceUpdate: 0, contentType: 'ARTICLE' })).toBe(0);
  });

  it('grows with days since update (freshness term)', () => {
    const score = computeDecayScore({ daysSinceUpdate: 180, contentType: 'ARTICLE' });
    expect(score).toBe(40);
  });

  it('adds the traffic-drop term', () => {
    const score = computeDecayScore({
      daysSinceUpdate: 0,
      contentType: 'ARTICLE',
      trafficTrend28d: -0.5,
    });
    expect(score).toBe(15);
  });

  it('caps at 100', () => {
    const score = computeDecayScore({
      daysSinceUpdate: 1000,
      contentType: 'ARTICLE',
      trafficTrend28d: -1,
      positionDelta: -10,
      brokenLinkRatio: 1,
    });
    expect(score).toBe(100);
  });
});

describe('nextRefreshDate', () => {
  it('adds the content-type interval', () => {
    const last = new Date('2026-01-01T00:00:00.000Z');
    const next = nextRefreshDate(last, 'CATEGORY', new Date('2026-01-01T00:00:00.000Z'));
    expect(next.toISOString().slice(0, 10)).toBe('2026-03-02');
  });
});

describe('decayStatus', () => {
  const now = new Date('2026-06-01T00:00:00.000Z');
  it('is DUE when past the refresh date', () => {
    expect(decayStatus(10, new Date('2026-05-01T00:00:00.000Z'), now)).toBe('DUE');
  });
  it('is DECAYING when the score is high', () => {
    expect(decayStatus(70, new Date('2027-01-01T00:00:00.000Z'), now)).toBe('DECAYING');
  });
  it('is OK otherwise', () => {
    expect(decayStatus(10, new Date('2027-01-01T00:00:00.000Z'), now)).toBe('OK');
  });
});