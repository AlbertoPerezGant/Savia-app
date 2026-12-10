import { describe, expect, it } from 'vitest';
import { syncBadge } from './status';

describe('syncBadge', () => {
  it('says the data stays on the phone in local mode', () => {
    expect(syncBadge({ online: true, pending: null })).toEqual({ label: 'Solo en este móvil', tone: 'young' });
  });

  it('says there is no connection before counting changes', () => {
    expect(syncBadge({ online: false, pending: 3 }).label).toBe('Sin conexión');
  });

  it('counts pending changes, or says everything is synced', () => {
    expect(syncBadge({ online: true, pending: 1 }).label).toBe('1 cambio pendiente');
    expect(syncBadge({ online: true, pending: 4 }).label).toBe('4 cambios pendientes');
    expect(syncBadge({ online: true, pending: 0 })).toEqual({ label: 'Sincronizado', tone: 'ok' });
  });
});
