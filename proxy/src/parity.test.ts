import { describe, expect, it } from 'vitest';
import {
  allInCostBps,
  badge,
  impactBps,
  isComparable,
  liquidityGrade,
  premiumBps,
  sessionStatus,
  slippageEstimate,
  summaryLine,
  US_MARKET_HOLIDAYS,
} from './parity';

// Fixtures: 2026 dates. 2026-07-15 is a Wednesday.
const open = new Date('2026-07-15T15:00:00Z'); // 11:00 NY, Regular
const afterHours = new Date('2026-07-15T22:00:00Z'); // 18:00 NY, After
const preMarket = new Date('2026-07-15T11:00:00Z'); // 07:00 NY, Pre
const weekend = new Date('2026-07-18T15:00:00Z'); // Saturday
const christmas = new Date('2026-12-25T15:00:00Z'); // holiday, Friday
const newYear = new Date('2027-01-01T15:00:00Z'); // holiday, Friday
const lateNight = new Date('2026-07-16T02:00:00Z'); // 22:00 NY -> Closed

describe('premiumBps', () => {
  it('computes premium over reference', () => {
    expect(premiumBps(101, 100)).toBeCloseTo(100);
    expect(premiumBps(99, 100)).toBeCloseTo(-100);
    expect(premiumBps(100, 100)).toBeCloseTo(0);
  });
});

describe('sessionStatus', () => {
  it('weekday open is Regular', () => {
    expect(sessionStatus(open)).toBe('Regular');
  });
  it('after-hours and pre-market', () => {
    expect(sessionStatus(afterHours)).toBe('After');
    expect(sessionStatus(preMarket)).toBe('Pre');
  });
  it('weekend is Closed', () => {
    expect(sessionStatus(weekend)).toBe('Closed');
  });
  it('25 Dec 2026 and 1 Jan 2027 are Closed', () => {
    expect(sessionStatus(christmas)).toBe('Closed');
    expect(sessionStatus(newYear)).toBe('Closed');
  });
  it('late night is Closed', () => {
    expect(sessionStatus(lateNight)).toBe('Closed');
  });
});

describe('isComparable', () => {
  it('Regular is comparable with a fresh reference', () => {
    expect(isComparable('Regular', 0)).toBe(true);
    expect(isComparable('Regular', 9 * 60 * 1000)).toBe(true);
  });
  it('stale reference (>10 min) is never comparable, even in Regular', () => {
    expect(isComparable('Regular', 11 * 60 * 1000)).toBe(false);
  });
  it('Pre/After need reference < 10 min old', () => {
    expect(isComparable('After', 9 * 60 * 1000)).toBe(true);
    expect(isComparable('After', 11 * 60 * 1000)).toBe(false);
    expect(isComparable('Pre', null)).toBe(false);
  });
  it('Closed is never comparable', () => {
    expect(isComparable('Closed', 0)).toBe(false);
  });
});

describe('badge', () => {
  it('bands per spec', () => {
    expect(badge(49, true)).toBe('In line');
    expect(badge(50, true)).toBe('Watch');
    expect(badge(150, true)).toBe('Watch');
    expect(badge(151, true)).toBe('Dislocated');
    expect(badge(-151, true)).toBe('Dislocated');
  });
  it('Not comparable when closed/stale', () => {
    expect(badge(10, false)).toBe('Not comparable');
    expect(badge(null, true)).toBe('Not comparable');
  });
});

describe('slippageEstimate', () => {
  it('S/(R+S) with R = half liquidity', () => {
    // S=100, liquidity=10000 -> R=5000 -> 100/5100
    expect(slippageEstimate(100, 10000)).toBeCloseTo(100 / 5100);
    expect(impactBps(100, 10000)).toBeCloseTo((100 / 5100) * 10000);
  });
  it('zero liquidity or size gives 0', () => {
    expect(slippageEstimate(100, 0)).toBe(0);
    expect(slippageEstimate(0, 10000)).toBe(0);
  });
});

describe('liquidityGrade', () => {
  it('grades per spec', () => {
    expect(liquidityGrade(30, 30)).toBe('A'); // <0.5% at $10k
    expect(liquidityGrade(80, 30)).toBe('B'); // <0.5% at $1k only
    expect(liquidityGrade(80, 90)).toBe('C'); // <1% at $1k
    expect(liquidityGrade(80, 150)).toBe('D');
    expect(liquidityGrade(null, 30)).toBe('D');
  });
});

describe('allInCostBps', () => {
  it('buy adds premium, sell negates it', () => {
    expect(allInCostBps(100, 20, 5, 'buy')).toBe(125);
    expect(allInCostBps(100, 20, 5, 'sell')).toBe(-75);
  });
});

describe('summaryLine', () => {
  it('deterministic templates', () => {
    expect(summaryLine('Regular', 'In line', 'A', 12)).toBe(
      'US market open; In line (12 bps above reference); liquidity deep (A).'
    );
    expect(summaryLine('Closed', 'Not comparable', 'D', null)).toBe(
      'US market closed; not comparable to reference right now; liquidity unverified (D).'
    );
  });
});
