// Parity engine — pure functions, no I/O. Exact definitions from the project spec.

export type SessionStatus = 'Regular' | 'Pre' | 'After' | 'Closed';
export type ParityBadge = 'In line' | 'Watch' | 'Dislocated' | 'Not comparable';
export type LiquidityGrade = 'A' | 'B' | 'C' | 'D';

/** US market holidays (NYSE-style), YYYY-MM-DD in America/New_York. */
export const US_MARKET_HOLIDAYS = new Set([
  '2026-01-01', // New Year's Day
  '2026-01-19', // MLK Day
  '2026-02-16', // Washington's Birthday
  '2026-04-03', // Good Friday
  '2026-05-25', // Memorial Day
  '2026-06-19', // Juneteenth
  '2026-07-03', // Independence Day (observed)
  '2026-09-07', // Labor Day
  '2026-11-26', // Thanksgiving
  '2026-12-25', // Christmas
  '2027-01-01', // New Year's Day
]);

/** premium_bps = (token_price - reference_price) / reference_price * 10000 */
export function premiumBps(tokenPrice: number, referencePrice: number): number {
  return ((tokenPrice - referencePrice) / referencePrice) * 10000;
}

function toDateKey(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** US session status for a moment in time, in America/New_York. */
export function sessionStatus(now: Date, holidays: Set<string> = US_MARKET_HOLIDAYS): SessionStatus {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  if (parts.weekday === 'Sat' || parts.weekday === 'Sun') return 'Closed';
  if (holidays.has(toDateKey(Number(parts.year), Number(parts.month), Number(parts.day)))) return 'Closed';
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  if (minutes >= 570 && minutes < 960) return 'Regular'; // 09:30–16:00
  if (minutes >= 240 && minutes < 570) return 'Pre'; // 04:00–09:30
  if (minutes >= 960 && minutes < 1200) return 'After'; // 16:00–20:00
  return 'Closed';
}

/** Comparable only if session is not Closed AND reference age < 10 min (stale reference is never comparable). */
export function isComparable(session: SessionStatus, referenceAgeMs: number | null): boolean {
  if (session === 'Closed') return false;
  return referenceAgeMs !== null && referenceAgeMs < 10 * 60 * 1000;
}

/** Badge from premium (bps) and comparability. */
export function badge(premium: number | null, comparable: boolean): ParityBadge {
  if (premium === null || !comparable) return 'Not comparable';
  const abs = Math.abs(premium);
  if (abs < 50) return 'In line';
  if (abs <= 150) return 'Watch';
  return 'Dislocated';
}

/**
 * Slippage estimate = S / (R + S), S = order size USD, R = half of pool liquidity USD.
 * Returns a fraction (0..1). Rough for concentrated liquidity; the live quote wins.
 */
export function slippageEstimate(orderSizeUsd: number, poolLiquidityUsd: number): number {
  if (!(poolLiquidityUsd > 0) || !(orderSizeUsd > 0)) return 0;
  const r = poolLiquidityUsd / 2;
  return orderSizeUsd / (r + orderSizeUsd);
}

/** Price impact in bps from the slippage estimate (fraction). */
export function impactBps(orderSizeUsd: number, poolLiquidityUsd: number): number {
  return slippageEstimate(orderSizeUsd, poolLiquidityUsd) * 10000;
}

/** A if impact < 0.5% at $10k; B if < 0.5% at $1k; C if < 1% at $1k; else D (or missing data). */
export function liquidityGrade(impactBpsAt10k: number | null, impactBpsAt1k: number | null): LiquidityGrade {
  if (impactBpsAt10k === null || impactBpsAt1k === null) return 'D';
  if (impactBpsAt10k < 50) return 'A';
  if (impactBpsAt1k < 50) return 'B';
  if (impactBpsAt1k < 100) return 'C';
  return 'D';
}

/** All-in cost bps: premium (buy) or negated premium (sell) + impact + fees. */
export function allInCostBps(premium: number, impact: number, fee: number, side: 'buy' | 'sell'): number {
  const signedPremium = side === 'buy' ? premium : -premium;
  return signedPremium + impact + fee;
}

/** Deterministic summary line from (session, badge, grade, premium sign). No LLM. */
export function summaryLine(session: SessionStatus, badgeValue: ParityBadge, grade: LiquidityGrade, premium: number | null): string {
  const sessionText =
    session === 'Regular' ? 'US market open' : session === 'Pre' ? 'Pre-market' : session === 'After' ? 'After-hours' : 'US market closed';
  const gradeText = grade === 'A' ? 'deep' : grade === 'B' ? 'adequate' : grade === 'C' ? 'thin' : 'unverified';
  if (badgeValue === 'Not comparable') {
    return `${sessionText}; not comparable to reference right now; liquidity ${gradeText} (${grade}).`;
  }
  const dir = premium === null ? '' : premium > 0 ? 'above' : premium < 0 ? 'below' : 'at';
  const bps = premium === null ? '' : ` (${Math.abs(Math.round(premium))} bps ${dir} reference)`;
  return `${sessionText}; ${badgeValue}${bps}; liquidity ${gradeText} (${grade}).`;
}
