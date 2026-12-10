import { formatCount } from '../../lib/format';

export type SyncBadge = { label: string; tone: 'ok' | 'young' };

/** What the badge in «Mis fincas» says. `pending` is null in local mode, where nothing syncs. */
export function syncBadge({ online, pending }: { online: boolean; pending: number | null }): SyncBadge {
  if (pending === null) return { label: 'Solo en este móvil', tone: 'young' };
  if (!online) return { label: 'Sin conexión', tone: 'young' };
  if (pending > 0) return { label: formatCount(pending, 'cambio pendiente', 'cambios pendientes'), tone: 'young' };
  return { label: 'Sincronizado', tone: 'ok' };
}
