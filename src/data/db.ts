// The phone's database (IndexedDB through Dexie): the source of truth for farms,
// parcels and works. Every change also lands in `outbox`, in the same transaction,
// for the synchroniser (src/data/sync) to send. Only repositories and the
// synchroniser touch this file.

import Dexie, { type EntityTable, type Transaction } from 'dexie';
import type { Farm, Id, Parcel, Work } from '../domain/types';
import { sampleData } from './sample';

type Timestamps = { createdAt: string; updatedAt: string };

export type FarmRow = Omit<Farm, 'parcels'> & Timestamps;
export type ParcelRow = Parcel & Timestamps;
export type WorkRow = Work & Timestamps;
export type PhotoRow = { id: Id; workId: Id; blob: Blob; createdAt: string; sample?: boolean };

export type SyncedTable = 'farms' | 'parcels' | 'works' | 'photos';

/** A change waiting to be sent to the server. The synchroniser reads the row by id. */
export type OutboxEntry = { seq?: number; table: SyncedTable; rowId: Id; op: 'put' | 'delete'; at: string };

/** Bookkeeping that is not domain data: the household this phone syncs with, pull cursors. */
export type MetaRow = { key: string; value: string };

export class SaviaDb extends Dexie {
  farms!: EntityTable<FarmRow, 'id'>;
  parcels!: EntityTable<ParcelRow, 'id'>;
  works!: EntityTable<WorkRow, 'id'>;
  photos!: EntityTable<PhotoRow, 'id'>;
  outbox!: EntityTable<OutboxEntry, 'seq'>;
  meta!: EntityTable<MetaRow, 'key'>;

  constructor(name = 'savia') {
    super(name);
    this.version(1).stores({
      farms: 'id, createdAt',
      parcels: 'id, farmId, createdAt',
      works: 'id, date, scope.farmId, createdAt',
      photos: 'id, workId',
      outbox: '++seq, table',
    });
    this.version(2).stores({ meta: 'key' });
    // Runs once, when the database is created: the app opens with the sample data.
    this.on('populate', (tx) => populateSampleData(tx));
  }

  /** Deletes the farms and everything on them, pending changes and pull cursors included. */
  clearSyncedData() {
    return this.transaction('rw', [this.farms, this.parcels, this.works, this.photos, this.outbox, this.meta], () =>
      Promise.all([
        this.farms.clear(),
        this.parcels.clear(),
        this.works.clear(),
        this.photos.clear(),
        this.outbox.clear(),
        this.meta.where('key').startsWith('cursor:').delete(),
      ]),
    );
  }
}

/** Sample rows get fixed timestamps in design order, so lists keep that order. */
function populateSampleData(tx: Transaction) {
  const at = (i: number) => {
    const time = new Date(Date.UTC(2026, 9, 1, 0, 0, i)).toISOString();
    return { createdAt: time, updatedAt: time };
  };
  let i = 0;
  const farms: FarmRow[] = [];
  const parcels: ParcelRow[] = [];
  for (const { parcels: farmParcels, ...farm } of sampleData.farms) {
    farms.push({ ...farm, sample: true, ...at(i++) });
    for (const parcel of farmParcels) parcels.push({ ...parcel, sample: true, ...at(i++) });
  }
  const works: WorkRow[] = sampleData.works.map((work) => ({ ...work, sample: true, ...at(i++) }));
  // Sample data never syncs, so it skips the outbox.
  return Promise.all([
    tx.table('farms').bulkAdd(farms),
    tx.table('parcels').bulkAdd(parcels),
    tx.table('works').bulkAdd(works),
  ]);
}
