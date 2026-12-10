import { describe, expect, it } from 'vitest';
import { sampleData } from '../data/sample';
import { formatRate } from '../lib/format';
import { campaignTotals, marginPerHa, parcelProfitability } from './economics';
import { farmAreaM2 } from './farms';

const { farms, harvest } = sampleData;
const parcels = harvest.parcels;

describe('campaignTotals', () => {
  it('adds up the parcels', () => {
    expect(campaignTotals(parcels)).toEqual({
      harvestKg: 18_400,
      incomeCents: 980_000,
      expenseCents: 420_000,
      marginCents: 560_000,
    });
  });

  it('is zero with no harvests', () => {
    expect(campaignTotals([])).toEqual({ harvestKg: 0, incomeCents: 0, expenseCents: 0, marginCents: 0 });
  });
});

describe('marginPerHa', () => {
  it('gives the average for the whole holding', () => {
    const area = farms.reduce((total, farm) => total + farmAreaM2(farm), 0);
    expect(formatRate(marginPerHa(560_000, area), 'ha')).toBe('767 €/ha');
  });

  it('is zero without area', () => {
    expect(marginPerHa(1000, 0)).toBe(0);
  });
});

describe('parcelProfitability', () => {
  const rows = parcelProfitability(farms, parcels);

  it('sorts by margin per hectare, best first', () => {
    expect(rows.map((r) => r.parcelName)).toEqual(['Parcela Norte', 'Parcela del Pozo', 'Era Alta']);
    expect(rows.map((r) => formatRate(r.marginPerHaCents, 'ha'))).toEqual(['973 €/ha', '694 €/ha', '650 €/ha']);
  });

  it('computes cost per kg', () => {
    expect(rows.map((r) => formatRate(r.costPerKgCents, 'kg', 2))).toEqual(['0,21 €/kg', '0,26 €/kg', '0,23 €/kg']);
  });

  it('scales bars against the best parcel', () => {
    expect(rows[0].relative).toBe(100);
    expect(rows.every((r) => r.relative > 0 && r.relative <= 100)).toBe(true);
  });

  it('skips harvests of unknown parcels', () => {
    expect(parcelProfitability(farms, [{ ...parcels[0], parcelId: 'missing' }])).toEqual([]);
  });
});
