import { UserError } from '../../lib/errors';
import type { Account, AccountState } from './types';

const local: AccountState = { status: 'local' };

const unavailable = () =>
  Promise.reject(new UserError('Este móvil no está conectado a la nube de Savia: los datos se guardan solo aquí.'));

/** Local mode: no server, nobody signs in, the data stays on the phone. */
export function createLocalAccount(): Account {
  return {
    getState: () => local,
    subscribe: () => () => {},
    signIn: unavailable,
    signUp: unavailable,
    sendPasswordReset: unavailable,
    updatePassword: unavailable,
    createHousehold: unavailable,
    joinHousehold: unavailable,
    signOut: () => Promise.resolve(),
    members: unavailable,
    createInvite: unavailable,
    setRole: unavailable,
    removeMember: unavailable,
  };
}
