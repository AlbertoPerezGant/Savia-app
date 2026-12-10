import type { Irrigation, Role, TreeStatus, WorkType } from './types';

export const workTypes = [
  'pruning',
  'fertilizing',
  'treatment',
  'irrigation',
  'harvest',
] as const satisfies readonly WorkType[];

export const workTypeLabel: Record<WorkType, string> = {
  pruning: 'Poda',
  fertilizing: 'Abonado',
  treatment: 'Tratamiento',
  irrigation: 'Riego',
  harvest: 'Recolección',
};

export const treeStatusLabel: Record<TreeStatus, string> = {
  productive: 'Productivo',
  young: 'Joven',
  sick: 'Enfermo',
};

/** Lower-case singular and plural, for counts such as "30 jóvenes". */
export const treeStatusCountLabel: Record<TreeStatus, [string, string]> = {
  productive: ['productivo', 'productivos'],
  young: ['joven', 'jóvenes'],
  sick: ['enfermo', 'enfermos'],
};

export const treeStatusTone: Record<TreeStatus, 'ok' | 'young' | 'sick'> = {
  productive: 'ok',
  young: 'young',
  sick: 'sick',
};

export const irrigationLabel: Record<Irrigation, string> = {
  dry: 'Secano',
  irrigated: 'Riego',
};

export const documentFileLabel = { pdf: 'PDF', photo: 'foto' } as const;

export const roleLabel: Record<Role, string> = { admin: 'Admin', member: 'Miembro' };
