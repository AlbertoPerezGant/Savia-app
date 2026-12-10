import { describe, expect, it } from 'vitest';
import { cx } from './cx';
import { formatDetails } from './format';
import { withAll } from './options';
import { sumBy } from './sum';

describe('cx', () => {
  it('keeps only the classes that are set', () => {
    expect(cx('card', false, undefined, null, 'card--compact')).toBe('card card--compact');
    expect(cx()).toBe('');
  });
});

describe('formatDetails', () => {
  it('joins the parts that are set with a middle dot', () => {
    expect(formatDetails(['4,2 ha', undefined, false, 'Picual'])).toBe('4,2 ha · Picual');
    expect(formatDetails([undefined])).toBe('');
  });
});

describe('sumBy', () => {
  it('adds up a field, zero for an empty list', () => {
    expect(sumBy([{ h: 8 }, { h: 6.5 }], (x) => x.h)).toBe(14.5);
    expect(sumBy([], () => 1)).toBe(0);
  });
});

describe('withAll', () => {
  it('puts «Todas» first', () => {
    expect(withAll([{ value: 'a', label: 'A' }])).toEqual([
      { value: 'all', label: 'Todas' },
      { value: 'a', label: 'A' },
    ]);
  });
});
