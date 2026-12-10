import { describe, expect, it } from 'vitest';
import { daysBetween, today } from './dates';

describe('today', () => {
  it('uses the local date, padded', () => {
    expect(today(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('daysBetween', () => {
  it('counts whole days in either direction', () => {
    expect(daysBetween('2026-12-10', '2026-12-10')).toBe(0);
    expect(daysBetween('2026-12-10', '2027-01-31')).toBe(52);
    expect(daysBetween('2026-12-10', '2026-12-01')).toBe(-9);
  });

  it('is not thrown off by daylight saving changes', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
  });
});
