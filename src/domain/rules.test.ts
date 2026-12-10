import { describe, expect, it } from 'vitest';
import { sampleData } from '../data/sample';
import { isExpiringSoon } from './documents';
import { isBelowMinimum, stockLevel } from './supplies';
import type { FarmDocument, Supply } from './types';
import { rowsLabel, scopeInFarm, scopeLabel } from './works';

describe('isExpiringSoon', () => {
  const doc = (expires: string | null): FarmDocument => ({
    id: 'd',
    name: 'Seguro',
    expires,
    scope: {},
    file: 'pdf',
  });

  it('warns within the notice period', () => {
    expect(isExpiringSoon(doc('2027-01-31'), '2026-12-10')).toBe(true);
    expect(isExpiringSoon(doc('2026-12-10'), '2026-12-10')).toBe(true);
  });

  it('does not warn for far, past or missing dates', () => {
    expect(isExpiringSoon(doc('2027-02-08'), '2026-12-10')).toBe(false);
    expect(isExpiringSoon(doc('2026-12-09'), '2026-12-10')).toBe(false);
    expect(isExpiringSoon(doc(null), '2026-12-10')).toBe(false);
  });
});

describe('supplies', () => {
  const supply = (stock: number): Supply => ({ id: 's', name: 'Cobre', unit: 'kg', stock, minimum: 10, capacity: 40 });

  it('gives the stock level as a clamped percentage', () => {
    expect(stockLevel(supply(10))).toBe(25);
    expect(stockLevel(supply(80))).toBe(100);
    expect(stockLevel({ ...supply(5), capacity: 0 })).toBe(0);
  });

  it('flags stock below the minimum', () => {
    expect(isBelowMinimum(supply(9))).toBe(true);
    expect(isBelowMinimum(supply(10))).toBe(false);
  });
});

describe('work scope labels', () => {
  const { farms } = sampleData;
  const north = farms[0].parcels[0];

  it('labels rows', () => {
    expect(rowsLabel(undefined)).toBeUndefined();
    expect(rowsLabel({ from: 3, to: 3 })).toBe('fila 3');
    expect(rowsLabel({ from: 1, to: 8 })).toBe('filas 1 a 8');
  });

  it('labels the place inside and across farms', () => {
    const rows = { farmId: farms[0].id, parcelId: north.id, rows: { from: 1, to: 8 } };
    const whole = { farmId: farms[0].id, parcelId: north.id };
    expect(scopeInFarm(farms, rows)).toBe('Parcela Norte, filas 1 a 8');
    expect(scopeInFarm(farms, whole)).toBe('Parcela Norte, toda');
    expect(scopeLabel(farms, rows)).toBe('El Collado · Parcela Norte, filas 1 a 8');
    expect(scopeLabel(farms, whole)).toBe('El Collado · Parcela Norte');
  });
});
