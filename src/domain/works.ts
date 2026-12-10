import { findParcel } from './farms';
import type { Farm, WorkScope } from './types';

/** "fila 3" or "filas 1 a 8"; undefined for a whole parcel. */
export function rowsLabel(rows: WorkScope['rows']): string | undefined {
  if (!rows) return undefined;
  return rows.from === rows.to ? `fila ${rows.from}` : `filas ${rows.from} a ${rows.to}`;
}

/** Where a work was done, for the farm's own list: "Parcela Norte, filas 1 a 8" or "Parcela del Pozo, toda". */
export function scopeInFarm(farms: Farm[], scope: WorkScope): string {
  const parcel = findParcel(farms, scope.parcelId)?.parcel.name ?? '';
  return `${parcel}, ${rowsLabel(scope.rows) ?? 'toda'}`;
}

/** Where a work was done, across farms: "El Collado · Parcela Norte, filas 1 a 8". */
export function scopeLabel(farms: Farm[], scope: WorkScope): string {
  const found = findParcel(farms, scope.parcelId);
  const rows = rowsLabel(scope.rows);
  const place = found ? `${found.farm.name} · ${found.parcel.name}` : '';
  return rows ? `${place}, ${rows}` : place;
}
