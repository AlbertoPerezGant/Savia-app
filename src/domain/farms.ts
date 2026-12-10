import { sumBy } from '../lib/sum';
import type { Farm, Id, Parcel } from './types';

export const farmAreaM2 = (farm: Farm) => sumBy(farm.parcels, (p) => p.areaM2);

export const farmTreeCount = (farm: Farm) => sumBy(farm.parcels, (p) => p.treeCount);

export const findParcel = (farms: Farm[], parcelId: Id): { farm: Farm; parcel: Parcel } | undefined => {
  for (const farm of farms) {
    const parcel = farm.parcels.find((p) => p.id === parcelId);
    if (parcel) return { farm, parcel };
  }
  return undefined;
};

/** "El Collado · Parcela Norte" for every parcel, in farm order. */
export const parcelOptions = (farms: Farm[]) =>
  farms.flatMap((farm) => farm.parcels.map((parcel) => ({ value: parcel.id, label: `${farm.name} · ${parcel.name}` })));
