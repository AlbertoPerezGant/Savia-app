import { describe, expect, it } from 'vitest';
import { splitByPercent } from './shares';

describe('splitByPercent', () => {
  it('splits exact amounts', () => {
    expect(splitByPercent(560_000, [40, 35, 25])).toEqual([224_000, 196_000, 140_000]);
  });

  it('always adds up to the total', () => {
    const parts = splitByPercent(100, [33.34, 33.33, 33.33]);
    expect(parts.reduce((a, b) => a + b, 0)).toBe(100);
    expect(splitByPercent(1, [50, 50]).reduce((a, b) => a + b, 0)).toBe(1);
  });

  it('gives rounding cents to the largest remainders', () => {
    expect(splitByPercent(100, [33.34, 33.33, 33.33])).toEqual([34, 33, 33]);
    expect(splitByPercent(7, [25, 25, 50])).toEqual([2, 2, 3]);
  });
});
