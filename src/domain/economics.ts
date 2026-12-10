import { findParcel } from './farms';
import type { Cents, Farm, ParcelHarvest } from './types';

export type CampaignTotals = {
  harvestKg: number;
  incomeCents: Cents;
  expenseCents: Cents;
  marginCents: Cents;
};

export function campaignTotals(harvests: ParcelHarvest[]): CampaignTotals {
  const sum = (pick: (h: ParcelHarvest) => number) => harvests.reduce((total, h) => total + pick(h), 0);
  const incomeCents = sum((h) => h.incomeCents);
  const expenseCents = sum((h) => h.expenseCents);
  return { harvestKg: sum((h) => h.harvestKg), incomeCents, expenseCents, marginCents: incomeCents - expenseCents };
}

/** Margin per hectare, in cents (not rounded). */
export const marginPerHa = (marginCents: Cents, areaM2: number) => (areaM2 > 0 ? marginCents / (areaM2 / 10_000) : 0);

export type ParcelProfitability = {
  parcelId: string;
  farmId: string;
  farmName: string;
  parcelName: string;
  harvestKg: number;
  incomeCents: Cents;
  expenseCents: Cents;
  marginPerHaCents: number;
  /** Cost per kg of olives, in cents (not rounded). */
  costPerKgCents: number;
  /** Margin per hectare as a percentage of the best parcel, for bars. */
  relative: number;
};

/** Each parcel's profitability, best margin per hectare first. */
export function parcelProfitability(farms: Farm[], harvests: ParcelHarvest[]): ParcelProfitability[] {
  const rows = harvests.flatMap((h) => {
    const found = findParcel(farms, h.parcelId);
    if (!found) return [];
    return [
      {
        parcelId: h.parcelId,
        farmId: found.farm.id,
        farmName: found.farm.name,
        parcelName: found.parcel.name,
        harvestKg: h.harvestKg,
        incomeCents: h.incomeCents,
        expenseCents: h.expenseCents,
        marginPerHaCents: marginPerHa(h.incomeCents - h.expenseCents, found.parcel.areaM2),
        costPerKgCents: h.harvestKg > 0 ? h.expenseCents / h.harvestKg : 0,
        relative: 0,
      },
    ];
  });
  rows.sort((a, b) => b.marginPerHaCents - a.marginPerHaCents);
  const best = rows[0]?.marginPerHaCents ?? 0;
  for (const row of rows) row.relative = best > 0 ? Math.round((row.marginPerHaCents / best) * 100) : 0;
  return rows;
}
