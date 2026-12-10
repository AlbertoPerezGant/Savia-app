// The synchroniser. One run pushes the outbox, then pulls what changed on the
// server since the last run.
//
// - Push: the pending rows of each table, in foreign-key order, as idempotent
//   upserts by id; photos go to Storage before their row. The outbox entries are
//   cleared only after everything was accepted, so a run that fails halfway is
//   simply repeated.
// - Pull: per table, the rows whose synced_at is after the table's cursor (minus a
//   few minutes, for writes that committed late). Newer local rows are kept: they
//   are still in the outbox and will win on the server too. Rows deleted on the
//   server are deleted here.
// - Sample data never leaves the phone, nor do works or photos added to it.

import type { Id } from '../../domain/types';
import type { FarmRow, ParcelRow, PhotoRow, SaviaDb, SyncedTable, WorkRow } from '../db';
import type { RemoteApi } from './remote';
import { fromRemote, photoPath, syncedTables, toIso, toRemote, type RemoteRow } from './rows';

type SyncEngineOptions = {
  db: SaviaDb;
  remote: RemoteApi;
  householdId: Id;
  /** How far back each pull looks before its cursor. */
  overlapMs?: number;
  pageSize?: number;
};

export type SyncEngine = {
  /** Runs a sync; while one runs, calls wait for it and then run once more. */
  sync(): Promise<void>;
};

const time = (iso: string) => new Date(iso).getTime();
const unique = <T>(values: T[]) => [...new Set(values)];

export function createSyncEngine({
  db,
  remote,
  householdId,
  overlapMs = 5 * 60_000,
  pageSize = 500,
}: SyncEngineOptions): SyncEngine {
  async function push() {
    const entries = await db.outbox.orderBy('seq').toArray();
    if (entries.length === 0) return;
    const lastSeq = entries[entries.length - 1].seq!;
    const pending = (table: SyncedTable) =>
      unique(entries.filter((entry) => entry.table === table).map((entry) => entry.rowId));
    const present = <T>(rows: (T | undefined)[]) => rows.filter((row): row is T => row !== undefined);

    const sampleFarms = new Set(await db.farms.filter((farm) => farm.sample === true).primaryKeys());
    const isSampleWork = (work: WorkRow | undefined) =>
      !work || work.sample === true || sampleFarms.has(work.scope.farmId);

    const farms = present(await db.farms.bulkGet(pending('farms'))).filter((farm) => !farm.sample);
    const parcels = present(await db.parcels.bulkGet(pending('parcels'))).filter(
      (parcel) => !parcel.sample && !sampleFarms.has(parcel.farmId),
    );
    const works = present(await db.works.bulkGet(pending('works'))).filter((work) => !isSampleWork(work));
    const allPhotos = present(await db.photos.bulkGet(pending('photos')));
    const photoWorks = await db.works.bulkGet(allPhotos.map((photo) => photo.workId));
    const photos = allPhotos.filter((photo, i) => !photo.sample && !isSampleWork(photoWorks[i]));

    if (farms.length)
      await remote.upsert(
        'farms',
        farms.map((row) => toRemote.farms(row, householdId)),
      );
    if (parcels.length)
      await remote.upsert(
        'parcels',
        parcels.map((row) => toRemote.parcels(row, householdId)),
      );
    if (works.length)
      await remote.upsert(
        'works',
        works.map((row) => toRemote.works(row, householdId)),
      );
    for (const photo of photos) await remote.uploadPhoto(photoPath(householdId, photo.id), photo.blob);
    if (photos.length)
      await remote.upsert(
        'photos',
        photos.map((row) => toRemote.photos(row, householdId)),
      );

    await db.outbox.where('seq').belowOrEqual(lastSeq).delete();
  }

  /** Saves a page of server rows; returns how many were applied, in order. */
  async function apply<T extends SyncedTable>(table: T, rows: RemoteRow<T>[]): Promise<number> {
    if (table === 'photos') return applyPhotos(rows as RemoteRow<'photos'>[]);
    const local = db.table<FarmRow | ParcelRow | WorkRow, Id>(table);
    const toRow = fromRemote[table as Exclude<SyncedTable, 'photos'>] as (row: RemoteRow<T>) => FarmRow;
    await db.transaction('rw', local, async () => {
      const current = await local.bulkGet(rows.map((row) => row.id));
      for (const [i, row] of rows.entries()) {
        if (row.deleted_at) await local.delete(row.id);
        else if (!current[i] || time(current[i].updatedAt) <= time(row.updated_at)) await local.put(toRow(row));
      }
    });
    return rows.length;
  }

  async function applyPhotos(rows: RemoteRow<'photos'>[]): Promise<number> {
    let applied = 0;
    for (const row of rows) {
      if (row.deleted_at) await db.photos.delete(row.id);
      else if (!(await db.photos.get(row.id))) {
        let blob: Blob;
        try {
          blob = await remote.downloadPhoto(row.storage_path);
        } catch {
          // Try again from this photo on the next run.
          break;
        }
        const photo: PhotoRow = { id: row.id, workId: row.work_id, blob, createdAt: toIso(row.created_at) };
        await db.photos.put(photo);
      }
      applied++;
    }
    return applied;
  }

  async function pull() {
    for (const table of syncedTables) {
      const key = `cursor:${table}`;
      const cursor = (await db.meta.get(key))?.value;
      let since = cursor ? new Date(time(cursor) - overlapMs).toISOString() : null;
      for (;;) {
        const rows = await remote.changesSince(table, since, pageSize);
        const applied = await apply(table, rows);
        if (applied > 0) {
          since = rows[applied - 1].synced_at;
          await db.meta.put({ key, value: since });
        }
        if (applied < rows.length || rows.length < pageSize) break;
      }
    }
  }

  let running: Promise<void> | null = null;
  let again = false;

  async function run() {
    do {
      again = false;
      await push();
      await pull();
    } while (again);
  }

  return {
    sync() {
      if (running) {
        again = true;
        return running;
      }
      running = run().finally(() => (running = null));
      return running;
    },
  };
}
