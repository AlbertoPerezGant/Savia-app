// How a row looks on the phone and on the server. The phone keeps camelCase rows
// shaped like the domain types; the server keeps snake_case columns plus the
// household and the sync bookkeeping.

import type { Id, Irrigation, TreeStatus, WorkType } from '../../domain/types';
import type { FarmRow, ParcelRow, PhotoRow, SyncedTable, WorkRow } from '../db';
import type { Database } from './database.types';

type Tables = Database['public']['Tables'];
export type RemoteRow<T extends SyncedTable> = Tables[T]['Row'];
export type RemoteInsert<T extends SyncedTable> = Tables[T]['Insert'];

/** Synced tables in the order the server's foreign keys need them pushed. */
export const syncedTables = ['farms', 'parcels', 'works', 'photos'] as const satisfies readonly SyncedTable[];

/** Where a photo's image lives in the "photos" bucket. */
export const photoPath = (householdId: Id, photoId: Id) => `${householdId}/${photoId}`;

const orNull = <T>(value: T | undefined) => value ?? null;
const orUndefined = <T>(value: T | null) => value ?? undefined;
/** The server answers "2026-12-10 09:00:00.123456+00"; the phone keeps "2026-12-10T09:00:00.123Z". */
export const toIso = (timestamp: string) => new Date(timestamp).toISOString();

export const toRemote = {
  farms: (row: FarmRow, householdId: Id): RemoteInsert<'farms'> => ({
    id: row.id,
    household_id: householdId,
    name: row.name,
    tree_status_counts: orNull(row.treeStatusCounts),
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  }),
  parcels: (row: ParcelRow, householdId: Id): RemoteInsert<'parcels'> => ({
    id: row.id,
    household_id: householdId,
    farm_id: row.farmId,
    name: row.name,
    area_m2: row.areaM2,
    tree_count: row.treeCount,
    variety: orNull(row.variety),
    irrigation: orNull(row.irrigation),
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  }),
  works: (row: WorkRow, householdId: Id): RemoteInsert<'works'> => ({
    id: row.id,
    household_id: householdId,
    farm_id: row.scope.farmId,
    parcel_id: row.scope.parcelId,
    title: row.title,
    type: row.type,
    date: row.date,
    rows_from: orNull(row.scope.rows?.from),
    rows_to: orNull(row.scope.rows?.to),
    cost_cents: row.costCents,
    notes: orNull(row.notes),
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  }),
  photos: (row: PhotoRow, householdId: Id): RemoteInsert<'photos'> => ({
    id: row.id,
    household_id: householdId,
    work_id: row.workId,
    storage_path: photoPath(householdId, row.id),
    content_type: row.blob.type || 'image/jpeg',
    created_at: row.createdAt,
    // Photos never change, so they were last updated when they were taken.
    updated_at: row.createdAt,
  }),
};

export const fromRemote = {
  farms: (row: RemoteRow<'farms'>): FarmRow => ({
    id: row.id,
    name: row.name,
    treeStatusCounts: orUndefined(row.tree_status_counts as Record<TreeStatus, number> | null),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  parcels: (row: RemoteRow<'parcels'>): ParcelRow => ({
    id: row.id,
    farmId: row.farm_id,
    name: row.name,
    areaM2: row.area_m2,
    treeCount: row.tree_count,
    variety: orUndefined(row.variety),
    irrigation: orUndefined(row.irrigation as Irrigation | null),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  works: (row: RemoteRow<'works'>): WorkRow => ({
    id: row.id,
    title: row.title,
    type: row.type as WorkType,
    date: row.date,
    scope: {
      farmId: row.farm_id,
      parcelId: row.parcel_id,
      ...(row.rows_from !== null && row.rows_to !== null && { rows: { from: row.rows_from, to: row.rows_to } }),
    },
    costCents: row.cost_cents,
    notes: orUndefined(row.notes),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
};
