// @vitest-environment node
// Node's Blob is what fake-indexeddb can store; jsdom's is not cloneable.
import { describe, expect, it } from 'vitest';
import { testDb } from '../../test/db';
import { createFakeRemote, type FakeRemote } from '../../test/fakeRemote';
import { createLocalRepositories } from '../repositories/local';
import { sampleData } from '../sample';
import { createSyncEngine } from './engine';

const householdId = '00000000-0000-4000-8000-0000000000f1';
const samplePlot = sampleData.farms[0].parcels[0];

/** A phone: its own database, repositories with their own clock, and a synchroniser. */
function phone(remote: FakeRemote, start = '2026-12-10T10:00:00.000Z') {
  const db = testDb();
  let clock = Date.parse(start);
  const repos = createLocalRepositories(db, () => new Date((clock += 1000)));
  const engine = createSyncEngine({ db, remote, householdId, pageSize: 2 });
  return { db, repos, sync: () => engine.sync() };
}

async function farmWithParcel(repos: ReturnType<typeof phone>['repos'], name: string) {
  const farmId = await repos.farms.create({ name });
  const parcelId = await repos.parcels.create(farmId, { name: 'Parcela', areaM2: 10_000, treeCount: 100 });
  return { farmId, parcelId };
}

describe('push', () => {
  it('sends pending rows with the household, and empties the outbox', async () => {
    const remote = createFakeRemote();
    const a = phone(remote);
    const { farmId, parcelId } = await farmWithParcel(a.repos, 'Los Olivares');
    await a.repos.works.create({
      parcelId,
      type: 'pruning',
      date: '2026-12-09',
      costCents: 18_000,
      photos: [new Blob(['jpeg'], { type: 'image/jpeg' })],
    });

    await a.sync();

    expect(remote.rows('farms')).toMatchObject([{ id: farmId, household_id: householdId, name: 'Los Olivares' }]);
    expect(remote.rows('parcels')).toMatchObject([{ farm_id: farmId, area_m2: 10_000, tree_count: 100 }]);
    expect(remote.rows('works')).toMatchObject([{ parcel_id: parcelId, cost_cents: 18_000, type: 'pruning' }]);
    expect(remote.rows('photos')).toMatchObject([{ content_type: 'image/jpeg' }]);
    expect(await remote.downloadPhoto(remote.rows('photos')[0].storage_path)).toBeInstanceOf(Blob);
    expect(await a.db.outbox.count()).toBe(0);
  });

  it('keeps sample data, and what was added to it, on the phone', async () => {
    const remote = createFakeRemote();
    const a = phone(remote);
    await a.repos.works.create({ parcelId: samplePlot.id, type: 'treatment', date: '2026-12-09', costCents: 0 });

    await a.sync();

    expect(remote.rows('farms')).toEqual([]);
    expect(remote.rows('works')).toEqual([]);
    expect(await a.db.outbox.count()).toBe(0);
    expect(await a.repos.works.list({ farmId: sampleData.farms[0].id })).toHaveLength(
      sampleData.works.filter((w) => w.scope.farmId === sampleData.farms[0].id).length + 1,
    );
  });

  it('keeps the outbox when the network fails, and sends it on the next run', async () => {
    const remote = createFakeRemote();
    const a = phone(remote);
    await a.repos.farms.create({ name: 'Sin red' });
    remote.online = false;

    await expect(a.sync()).rejects.toThrow('offline');
    expect(await a.db.outbox.count()).toBe(1);

    remote.online = true;
    await a.sync();
    expect(remote.rows('farms')).toHaveLength(1);
    expect(await a.db.outbox.count()).toBe(0);
  });
});

describe('pull', () => {
  it('brings rows and photos from other phones, page by page', async () => {
    const remote = createFakeRemote();
    const a = phone(remote);
    const b = phone(remote);
    await farmWithParcel(a.repos, 'Uno');
    const { parcelId } = await farmWithParcel(a.repos, 'Dos');
    await a.repos.works.create({
      parcelId,
      type: 'harvest',
      date: '2026-11-20',
      costCents: 0,
      photos: [new Blob(['vale'], { type: 'image/png' })],
    });
    await a.sync();

    await b.sync();

    expect((await b.repos.farms.list()).filter((f) => !f.sample).map((f) => f.name)).toEqual(['Uno', 'Dos']);
    expect(await b.repos.works.list({ farmId: (await a.repos.farms.list()).at(-1)!.id })).toMatchObject([
      { type: 'harvest', scope: { parcelId } },
    ]);
    const [photo] = await b.db.photos.toArray();
    expect(photo.blob.type).toBe('image/png');
    expect(await b.db.outbox.count()).toBe(0);
  });

  it('deletes rows deleted on the server', async () => {
    const remote = createFakeRemote();
    const a = phone(remote);
    const b = phone(remote);
    const farmId = await a.repos.farms.create({ name: 'Vendida' });
    await a.sync();
    await b.sync();
    expect(await b.repos.farms.get(farmId)).toBeDefined();

    const [row] = remote.rows('farms');
    await remote.upsert('farms', [{ ...row, deleted_at: '2026-12-11T00:00:00Z', updated_at: '2026-12-11T00:00:00Z' }]);
    await b.sync();

    expect(await b.repos.farms.get(farmId)).toBeUndefined();
  });

  it('waits for a photo it cannot download, and gets it on the next run', async () => {
    const remote = createFakeRemote();
    const a = phone(remote);
    const b = phone(remote);
    const { parcelId } = await farmWithParcel(a.repos, 'Fotos');
    await a.repos.works.create({
      parcelId,
      type: 'pruning',
      date: '2026-12-01',
      costCents: 0,
      photos: [new Blob(['1'], { type: 'image/jpeg' })],
    });
    await a.sync();
    const download = remote.downloadPhoto;
    remote.downloadPhoto = () => Promise.reject(new Error('timeout'));

    await b.sync();
    expect(await b.db.photos.count()).toBe(0);

    remote.downloadPhoto = download;
    await b.sync();
    expect(await b.db.photos.count()).toBe(1);
  });
});

describe('two phones', () => {
  it('register works offline and converge without loss or duplicates', async () => {
    const remote = createFakeRemote();
    const a = phone(remote, '2026-12-10T10:00:00.000Z');
    const b = phone(remote, '2026-12-10T11:00:00.000Z');
    const { farmId, parcelId } = await farmWithParcel(a.repos, 'Compartida');
    await a.sync();
    await b.sync();

    remote.online = false;
    for (const [i, device] of [a, b, a, b, b].entries()) {
      await device.repos.works.create({ parcelId, type: 'irrigation', date: `2026-12-1${i}`, costCents: i * 100 });
    }
    await expect(a.sync()).rejects.toThrow();
    await expect(b.sync()).rejects.toThrow();

    remote.online = true;
    await a.sync();
    await b.sync();
    await a.sync();

    const worksOn = async (device: typeof a) => (await device.repos.works.list({ farmId })).map((w) => w.date).sort();
    const dates = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
    expect(await worksOn(a)).toEqual(dates);
    expect(await worksOn(b)).toEqual(dates);
    expect(remote.rows('works')).toHaveLength(5);
  });

  it('keep the latest change when both edit the same row', async () => {
    const remote = createFakeRemote();
    const a = phone(remote, '2026-12-10T10:00:00.000Z');
    const b = phone(remote, '2026-12-10T11:00:00.000Z');
    const farmId = await a.repos.farms.create({ name: 'Original' });
    await a.sync();
    await b.sync();

    await b.repos.farms.update(farmId, { name: 'De B, más tarde' });
    await a.repos.farms.update(farmId, { name: 'De A, antes' });
    await b.sync();
    await a.sync();
    await b.sync();

    expect((await a.repos.farms.get(farmId))?.name).toBe('De B, más tarde');
    expect((await b.repos.farms.get(farmId))?.name).toBe('De B, más tarde');
  });
});
