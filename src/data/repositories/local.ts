// Repositories over the phone's database. Each write is one Dexie transaction that
// saves the row and queues it in the outbox, so a change is never saved without
// being queued for sync, nor queued without being saved.

import { farmInputSchema, parcelInputSchema, workInputSchema } from '../../domain/schemas';
import { workTypeLabel } from '../../domain/labels';
import type { Farm, Id } from '../../domain/types';
import { newId } from '../../lib/ids';
import { fromBackup, toBackup } from '../backup';
import type { FarmRow, ParcelRow, SaviaDb, SyncedTable } from '../db';
import type { Repositories } from './types';

type LocalRepositories = Pick<Repositories, 'farms' | 'parcels' | 'works' | 'sampleData' | 'backup'>;

/** A row without the database's bookkeeping. */
function strip<T extends { createdAt: string; updatedAt?: string }>(row: T): Omit<T, 'createdAt' | 'updatedAt'> {
  const copy: Partial<T> = { ...row };
  delete copy.createdAt;
  delete copy.updatedAt;
  return copy as Omit<T, 'createdAt' | 'updatedAt'>;
}

const toFarm = (farm: FarmRow, parcels: ParcelRow[]): Farm => ({
  ...strip(farm),
  parcels: parcels.filter((p) => p.farmId === farm.id).map(strip),
});

export function createLocalRepositories(db: SaviaDb, now = () => new Date()): LocalRepositories {
  const queue = (table: SyncedTable, rowId: Id) => db.outbox.add({ table, rowId, op: 'put', at: now().toISOString() });

  return {
    farms: {
      async list() {
        const [farms, parcels] = await Promise.all([
          db.farms.orderBy('createdAt').toArray(),
          db.parcels.orderBy('createdAt').toArray(),
        ]);
        return farms.map((farm) => toFarm(farm, parcels));
      },
      async get(id) {
        const [farm, parcels] = await Promise.all([
          db.farms.get(id),
          db.parcels.where('farmId').equals(id).sortBy('createdAt'),
        ]);
        return farm && toFarm(farm, parcels);
      },
      async create(input) {
        const { name } = farmInputSchema.parse(input);
        const id = newId();
        const at = now().toISOString();
        await db.transaction('rw', db.farms, db.outbox, async () => {
          await db.farms.add({ id, name, createdAt: at, updatedAt: at });
          await queue('farms', id);
        });
        return id;
      },
      async update(id, input) {
        const { name } = farmInputSchema.parse(input);
        await db.transaction('rw', db.farms, db.outbox, async () => {
          const changed = await db.farms.update(id, { name, updatedAt: now().toISOString() });
          if (!changed) throw new Error(`Farm ${id} not found`);
          await queue('farms', id);
        });
      },
    },

    parcels: {
      async get(id) {
        const parcel = await db.parcels.get(id);
        return parcel && strip(parcel);
      },
      async create(farmId, input) {
        const parcel = parcelInputSchema.parse(input);
        const id = newId();
        const at = now().toISOString();
        await db.transaction('rw', db.farms, db.parcels, db.outbox, async () => {
          if (!(await db.farms.get(farmId))) throw new Error(`Farm ${farmId} not found`);
          await db.parcels.add({ ...parcel, id, farmId, createdAt: at, updatedAt: at });
          await queue('parcels', id);
        });
        return id;
      },
      async update(id, input) {
        const parcel = parcelInputSchema.parse(input);
        await db.transaction('rw', db.parcels, db.outbox, async () => {
          const current = await db.parcels.get(id);
          if (!current) throw new Error(`Parcel ${id} not found`);
          // put, not update: clearing the variety must remove it.
          await db.parcels.put({
            ...current,
            ...parcel,
            variety: parcel.variety,
            irrigation: parcel.irrigation,
            updatedAt: now().toISOString(),
          });
          await queue('parcels', id);
        });
      },
    },

    works: {
      async list(filter = {}) {
        const rows = filter.farmId
          ? await db.works.where('scope.farmId').equals(filter.farmId).toArray()
          : await db.works.toArray();
        rows.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
        return rows.map(strip);
      },
      async create(input) {
        const { photos, ...work } = workInputSchema.parse(input);
        const id = newId();
        const at = now().toISOString();
        await db.transaction('rw', [db.parcels, db.works, db.photos, db.outbox], async () => {
          const parcel = await db.parcels.get(work.parcelId);
          if (!parcel) throw new Error(`Parcel ${work.parcelId} not found`);
          await db.works.add({
            id,
            title: workTypeLabel[work.type],
            type: work.type,
            date: work.date,
            scope: { farmId: parcel.farmId, parcelId: parcel.id },
            costCents: work.costCents,
            notes: work.notes,
            createdAt: at,
            updatedAt: at,
          });
          await queue('works', id);
          for (const blob of photos) {
            const photoId = newId();
            await db.photos.add({ id: photoId, workId: id, blob, createdAt: at });
            await queue('photos', photoId);
          }
        });
        return id;
      },
    },

    sampleData: {
      async exists() {
        return (await db.farms.filter((farm) => farm.sample === true).count()) > 0;
      },
      async clear() {
        await db.transaction('rw', [db.farms, db.parcels, db.works, db.photos, db.outbox], async () => {
          const farmIds = await db.farms.filter((farm) => farm.sample === true).primaryKeys();
          const parcelIds = await db.parcels.where('farmId').anyOf(farmIds).primaryKeys();
          const workIds = await db.works.where('scope.farmId').anyOf(farmIds).primaryKeys();
          const photoIds = await db.photos.where('workId').anyOf(workIds).primaryKeys();
          // Rows added on a sample farm go too, with their pending changes.
          const gone = new Set<Id>([...farmIds, ...parcelIds, ...workIds, ...photoIds]);
          await db.outbox.filter((entry) => gone.has(entry.rowId)).delete();
          await Promise.all([
            db.farms.bulkDelete(farmIds),
            db.parcels.bulkDelete(parcelIds),
            db.works.bulkDelete(workIds),
            db.photos.bulkDelete(photoIds),
          ]);
        });
      },
    },

    backup: {
      async export() {
        const [farms, parcels, works, photos] = await Promise.all([
          db.farms.toArray(),
          db.parcels.toArray(),
          db.works.toArray(),
          db.photos.toArray(),
        ]);
        return toBackup({ farms, parcels, works, photos }, now().toISOString());
      },
      async import(file) {
        const rows = fromBackup(file);
        await db.transaction('rw', [db.farms, db.parcels, db.works, db.photos, db.outbox], async () => {
          await Promise.all([
            db.farms.bulkPut(rows.farms),
            db.parcels.bulkPut(rows.parcels),
            db.works.bulkPut(rows.works),
            db.photos.bulkPut(rows.photos),
          ]);
          const tables = ['farms', 'parcels', 'works', 'photos'] as const;
          for (const table of tables) {
            for (const row of rows[table]) if (!row.sample) await queue(table, row.id);
          }
        });
        return {
          farms: rows.farms.length,
          parcels: rows.parcels.length,
          works: rows.works.length,
          photos: rows.photos.length,
        };
      },
    },
  };
}
