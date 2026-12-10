// The JSON copy exported from Ajustes: every row of the phone's database, with
// photos as base64. It is the safety net until v0.4 syncs to the server.

import { z } from 'zod';
import { workTypes } from '../domain/labels';
import type { FarmRow, ParcelRow, PhotoRow, WorkRow } from './db';

const timestamps = { createdAt: z.string(), updatedAt: z.string() };

const backupSchema = z.object({
  app: z.literal('savia'),
  version: z.literal(1),
  exportedAt: z.string(),
  farms: z.array(z.looseObject({ id: z.guid(), name: z.string(), ...timestamps })),
  parcels: z.array(
    z.looseObject({
      id: z.guid(),
      farmId: z.guid(),
      name: z.string(),
      areaM2: z.number(),
      treeCount: z.number(),
      ...timestamps,
    }),
  ),
  works: z.array(
    z.looseObject({
      id: z.guid(),
      title: z.string(),
      type: z.enum(workTypes),
      date: z.iso.date(),
      scope: z.looseObject({ farmId: z.guid(), parcelId: z.guid() }),
      costCents: z.number(),
      ...timestamps,
    }),
  ),
  photos: z.array(
    z.object({
      id: z.guid(),
      workId: z.guid(),
      createdAt: z.string(),
      sample: z.boolean().optional(),
      type: z.string(),
      data: z.string(),
    }),
  ),
});

export type BackupFile = z.infer<typeof backupSchema>;

export type BackupRows = { farms: FarmRow[]; parcels: ParcelRow[]; works: WorkRow[]; photos: PhotoRow[] };

export async function toBackup(rows: BackupRows, exportedAt: string): Promise<BackupFile> {
  const photos = await Promise.all(
    rows.photos.map(async ({ blob, ...photo }) => ({ ...photo, type: blob.type, data: await toBase64(blob) })),
  );
  return { app: 'savia', version: 1, exportedAt, ...rows, photos };
}

/** Throws a Spanish message when the file is not a valid Savia copy. */
export function fromBackup(file: unknown): BackupRows {
  const parsed = backupSchema.safeParse(file);
  if (!parsed.success) throw new Error('El archivo no es una copia de Savia o está dañado.');
  const { farms, parcels, works, photos } = parsed.data;
  return {
    farms: farms as FarmRow[],
    parcels: parcels as ParcelRow[],
    works: works as WorkRow[],
    photos: photos.map(({ type, data, ...photo }) => ({ ...photo, blob: fromBase64(data, type) })),
  };
}

async function toBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function fromBase64(data: string, type: string): Blob {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type });
}
