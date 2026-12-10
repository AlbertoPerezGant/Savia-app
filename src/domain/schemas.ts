// What a valid farm, parcel or work looks like before it is saved. Forms use these
// to show messages; repositories parse again, so nothing invalid reaches the database.

import { z } from 'zod';
import { workTypes } from './labels';

const name = (missing: string) => z.string().trim().min(1, missing).max(60, 'Como mucho 60 caracteres');

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Como mucho ${max} caracteres`)
    .optional()
    .transform((value) => value || undefined);

export const farmInputSchema = z.object({
  name: name('Escribe el nombre de la finca'),
});
export type FarmInput = z.input<typeof farmInputSchema>;

export const parcelInputSchema = z.object({
  name: name('Escribe el nombre de la parcela'),
  areaM2: z
    .number({ error: 'Escribe la superficie en hectáreas, como 4,2' })
    .int()
    .positive('La superficie tiene que ser mayor que 0'),
  treeCount: z
    .number({ error: 'Escribe el número de olivos, sin decimales' })
    .int('Escribe el número de olivos, sin decimales')
    .min(0, 'No puede ser negativo'),
  variety: optionalText(40),
  irrigation: z.enum(['dry', 'irrigated']).optional(),
});
export type ParcelInput = z.input<typeof parcelInputSchema>;

/** Anything with a type and bytes: browsers' Blob and File, and Node's in tests. */
const blob = z.custom<Blob>(
  (value) => typeof value === 'object' && value !== null && 'arrayBuffer' in value && 'type' in value,
  'No es una foto',
);

export const workInputSchema = z.object({
  parcelId: z.guid('Elige la parcela'),
  type: z.enum(workTypes, 'Elige el tipo de labor'),
  date: z.iso.date('Escribe la fecha como dd/mm/aaaa'),
  costCents: z
    .number({ error: 'Escribe el coste en euros, como 180 o 96,50' })
    .int()
    .min(0, 'El coste no puede ser negativo'),
  notes: optionalText(500),
  photos: z.array(blob).max(10, 'Como mucho 10 fotos').default([]),
});
export type WorkInput = z.input<typeof workInputSchema>;

// ───────── Account ─────────

const email = z.string().trim().min(1, 'Escribe tu correo').pipe(z.email('Ese correo no parece válido'));
const newPassword = z.string().min(8, 'Al menos 8 caracteres');
const displayName = z.string().trim().min(1, 'Escribe tu nombre').max(60, 'Como mucho 60 caracteres');
const householdName = z.string().trim().min(1, 'Escribe un nombre para la familia').max(80, 'Como mucho 80 caracteres');
/** Codes are 8 letters and digits; spaces and dashes typed by hand are ignored. */
const inviteCode = z
  .string()
  .transform((value) => value.replace(/[^a-z0-9]/gi, '').toUpperCase())
  .pipe(z.string().length(8, 'El código tiene 8 letras y números'));

export const signInSchema = z.object({ email, password: z.string().min(1, 'Escribe tu contraseña') });
export const emailSchema = z.object({ email });
export const newPasswordSchema = z.object({ password: newPassword });
export const newHouseholdSchema = z.object({ householdName, displayName });
export const joinHouseholdSchema = z.object({ inviteCode, displayName });
export const signUpSchema = newHouseholdSchema.extend({ email, password: newPassword });
export const joinSignUpSchema = joinHouseholdSchema.extend({ email, password: newPassword });
