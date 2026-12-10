import type { Cents } from './types';

/**
 * Splits an amount by percentages so the parts add up to the exact total:
 * cents lost to rounding go to the largest remainders first.
 */
export function splitByPercent(totalCents: Cents, percents: number[]): Cents[] {
  const exact = percents.map((p) => (totalCents * p) / 100);
  const parts = exact.map(Math.floor);
  const target = Math.round(exact.reduce((a, b) => a + b, 0));
  let missing = target - parts.reduce((a, b) => a + b, 0);
  const byRemainder = exact.map((value, i) => ({ i, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest);
  for (const { i } of byRemainder) {
    if (missing <= 0) break;
    parts[i] += 1;
    missing -= 1;
  }
  return parts;
}
