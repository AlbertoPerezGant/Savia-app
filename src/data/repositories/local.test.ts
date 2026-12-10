// @vitest-environment node
// Node's Blob is what fake-indexeddb can store; jsdom's is not cloneable.
import { describe, expect, it } from 'vitest';
import { testDb } from '../../test/db';
import { sampleData } from '../sample';
import { createLocalRepositories } from './local';

const clock = () => new Date('2026-12-10T10:00:00.000Z');

function setup() {
  const db = testDb();
  return { db, repos: createLocalRepositories(db, clock) };
}

const [collado, solana] = sampleData.farms;
const norte = collado.parcels[0];

const parcelInput = {
  name: 'Los Llanos',
  areaM2: 15_000,
  treeCount: 180,
  variety: 'Hojiblanca',
  irrigation: 'dry' as const,
};

describe('sample data', () => {
  it('fills a new database, without queueing it for sync', async () => {
    const { db, repos } = setup();
    const farms = await repos.farms.list();
    expect(farms.map((f) => f.name)).toEqual(['El Collado', 'La Solana']);
    expect(farms[0].parcels.map((p) => p.name)).toEqual(['Parcela Norte', 'Parcela del Pozo']);
    expect(farms[0]).not.toHaveProperty('createdAt');
    expect(await repos.sampleData.exists()).toBe(true);
    expect(await db.outbox.count()).toBe(0);
  });

  it('clears sample farms with everything done on them, pending changes included', async () => {
    const { db, repos } = setup();
    const mine = await repos.farms.create({ name: 'Mi finca' });
    await repos.works.create({ parcelId: norte.id, type: 'pruning', date: '2026-12-09', costCents: 100 });

    await repos.sampleData.clear();

    expect((await repos.farms.list()).map((f) => f.id)).toEqual([mine]);
    expect(await repos.works.list()).toEqual([]);
    expect(await repos.sampleData.exists()).toBe(false);
    expect((await db.outbox.toArray()).map((e) => e.rowId)).toEqual([mine]);
  });
});

describe('farms', () => {
  it('creates a farm and queues it in the same transaction', async () => {
    const { db, repos } = setup();
    const id = await repos.farms.create({ name: '  Los Olivares  ' });

    expect(await repos.farms.get(id)).toEqual({ id, name: 'Los Olivares', parcels: [] });
    expect(await db.outbox.toArray()).toEqual([
      { seq: 1, table: 'farms', rowId: id, op: 'put', at: '2026-12-10T10:00:00.000Z' },
    ]);
  });

  it('renames a farm', async () => {
    const { db, repos } = setup();
    await repos.farms.update(solana.id, { name: 'La Solana Alta' });
    expect((await repos.farms.get(solana.id))?.name).toBe('La Solana Alta');
    expect(await db.outbox.count()).toBe(1);
  });

  it('rejects invalid input and unknown farms without writing anything', async () => {
    const { db, repos } = setup();
    await expect(repos.farms.create({ name: '   ' })).rejects.toThrow();
    await expect(repos.farms.update('3f1c1b8e-0000-4000-8000-000000000000', { name: 'X' })).rejects.toThrow();
    expect(await db.outbox.count()).toBe(0);
  });
});

describe('parcels', () => {
  it('adds a parcel to a farm', async () => {
    const { repos } = setup();
    const id = await repos.parcels.create(solana.id, parcelInput);
    const farm = await repos.farms.get(solana.id);
    expect(farm?.parcels.map((p) => p.name)).toEqual(['Era Alta', 'Los Llanos']);
    expect(await repos.parcels.get(id)).toEqual({ id, farmId: solana.id, ...parcelInput });
  });

  it('edits a parcel and can clear optional fields', async () => {
    const { repos } = setup();
    await repos.parcels.update(norte.id, { name: 'Norte', areaM2: 25_000, treeCount: 320 });
    expect(await repos.parcels.get(norte.id)).toEqual({
      id: norte.id,
      farmId: collado.id,
      name: 'Norte',
      areaM2: 25_000,
      treeCount: 320,
      sample: true,
    });
  });

  it('does not add a parcel to a farm that does not exist', async () => {
    const { db, repos } = setup();
    await expect(repos.parcels.create('3f1c1b8e-0000-4000-8000-000000000000', parcelInput)).rejects.toThrow();
    expect(await db.parcels.count()).toBe(3);
  });
});

describe('works', () => {
  it('saves a work with its photos and queues all of them', async () => {
    const { db, repos } = setup();
    const photo = new Blob(['jpeg bytes'], { type: 'image/jpeg' });
    const id = await repos.works.create({
      parcelId: norte.id,
      type: 'pruning',
      date: '2026-12-10',
      costCents: 18_000,
      notes: 'Filas 1 a 8',
      photos: [photo, photo],
    });

    const [latest] = await repos.works.list({ farmId: collado.id });
    expect(latest).toEqual({
      id,
      title: 'Poda',
      type: 'pruning',
      date: '2026-12-10',
      scope: { farmId: collado.id, parcelId: norte.id },
      costCents: 18_000,
      notes: 'Filas 1 a 8',
    });
    const photos = await db.photos.where('workId').equals(id).toArray();
    expect(photos).toHaveLength(2);
    expect(await photos[0].blob.text()).toBe('jpeg bytes');
    expect((await db.outbox.toArray()).map((e) => e.table)).toEqual(['works', 'photos', 'photos']);
  });

  it('lists newest first, filtered by farm', async () => {
    const { repos } = setup();
    const all = await repos.works.list();
    expect(all.map((w) => w.date)).toEqual([...all.map((w) => w.date)].sort().reverse());
    expect((await repos.works.list({ farmId: solana.id })).every((w) => w.scope.farmId === solana.id)).toBe(true);
  });

  it('rejects an invalid work and saves nothing', async () => {
    const { db, repos } = setup();
    const before = await db.works.count();
    await expect(
      repos.works.create({ parcelId: norte.id, type: 'pruning', date: '2026-02-30', costCents: 100 }),
    ).rejects.toThrow();
    await expect(
      repos.works.create({
        parcelId: '3f1c1b8e-0000-4000-8000-000000000000',
        type: 'pruning',
        date: '2026-12-10',
        costCents: 100,
      }),
    ).rejects.toThrow();
    expect(await db.works.count()).toBe(before);
    expect(await db.outbox.count()).toBe(0);
  });
});

describe('backup', () => {
  it('restores everything, photos included, into an empty phone', async () => {
    const source = setup();
    const farmId = await source.repos.farms.create({ name: 'Mi finca' });
    const parcelId = await source.repos.parcels.create(farmId, parcelInput);
    await source.repos.works.create({
      parcelId,
      type: 'harvest',
      date: '2026-12-01',
      costCents: 0,
      photos: [new Blob([new Uint8Array([0, 255, 128])], { type: 'image/png' })],
    });
    // Through JSON, as a downloaded file would be.
    const file = JSON.parse(JSON.stringify(await source.repos.backup.export()));

    const target = setup();
    await target.repos.sampleData.clear();
    const counts = await target.repos.backup.import(file);

    expect(counts).toEqual({ farms: 3, parcels: 4, works: 5, photos: 1 });
    expect(await target.repos.farms.list()).toEqual(await source.repos.farms.list());
    expect(await target.repos.works.list()).toEqual(await source.repos.works.list());
    const [photo] = await target.db.photos.toArray();
    expect(photo.blob.type).toBe('image/png');
    expect([...new Uint8Array(await photo.blob.arrayBuffer())]).toEqual([0, 255, 128]);
    // Only the real rows wait for sync, not the sample ones.
    expect(await target.db.outbox.count()).toBe(4);
  });

  it('refuses a file that is not a Savia copy', async () => {
    const { repos } = setup();
    await expect(repos.backup.import({ hello: 'world' })).rejects.toThrow('no es una copia de Savia');
  });
});
