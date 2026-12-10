import { describe, expect, it } from 'vitest';
import { parseDate, parseDecimal, parseHectares, parseInteger, parseMoney } from './parse';

describe('parseDecimal', () => {
  it('reads Spanish numbers', () => {
    expect(parseDecimal('4,2')).toBe(4.2);
    expect(parseDecimal(' 1.234,5 ')).toBe(1234.5);
    expect(parseDecimal('18.400')).toBe(18400);
    expect(parseDecimal('180')).toBe(180);
  });

  it('takes a lone dot as the decimal mark', () => {
    expect(parseDecimal('4.2')).toBe(4.2);
  });

  it('gives undefined for nothing and NaN for text', () => {
    expect(parseDecimal('')).toBeUndefined();
    expect(parseDecimal('abc')).toBeNaN();
    expect(parseDecimal(',')).toBeNaN();
  });
});

describe('units', () => {
  it('converts to integers', () => {
    expect(parseMoney('96,50')).toBe(9650);
    expect(parseMoney('0,1')).toBe(10);
    expect(parseHectares('4,2')).toBe(42_000);
    expect(parseInteger('310')).toBe(310);
    expect(parseInteger('3,5')).toBeNaN();
    expect(parseMoney('')).toBeUndefined();
  });
});

describe('parseDate', () => {
  it('reads dd/mm/aaaa', () => {
    expect(parseDate('07/12/2026')).toBe('2026-12-07');
    expect(parseDate('7/2/2027')).toBe('2027-02-07');
  });

  it('rejects dates that do not exist', () => {
    expect(parseDate('30/02/2026')).toBe('');
    expect(parseDate('2026-12-07')).toBe('');
    expect(parseDate('')).toBe('');
  });
});
