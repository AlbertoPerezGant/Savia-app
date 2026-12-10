// The account over Supabase Auth and the household functions of the migration.
// The membership is cached on the phone, so the app opens without network once
// the person has signed in.

import type { AuthError, PostgrestError, Session, SupabaseClient } from '@supabase/supabase-js';
import type { SaviaDb } from '../db';
import type { Database } from '../sync/database.types';
import { UserError } from '../../lib/errors';
import type { Role } from '../../domain/types';
import type { Account, AccountState, Membership } from './types';

const membershipKey = 'membership';

type PendingHousehold = { display_name?: string; household_name?: string | null; invite_code?: string | null };

const messages: Record<string, string> = {
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  email_not_confirmed: 'Confirma antes tu correo con el enlace que te hemos enviado.',
  user_already_exists: 'Ya hay una cuenta con ese correo. Entra con tu contraseña.',
  email_exists: 'Ya hay una cuenta con ese correo. Entra con tu contraseña.',
  weak_password: 'La contraseña debe tener al menos 8 caracteres.',
  same_password: 'La contraseña nueva debe ser distinta de la anterior.',
  over_email_send_rate_limit: 'Has pedido demasiados correos. Espera unos minutos.',
  invalid_invite: 'El código no es válido o ha caducado. Pide uno nuevo.',
  already_member: 'Ya perteneces a una familia.',
  last_admin: 'La familia necesita al menos una persona administradora.',
};

/** The Spanish message for a failed call; network errors read as such. */
function toUserError(error: AuthError | PostgrestError | Error): UserError {
  const key = ('code' in error && error.code) || ('hint' in error && error.hint) || '';
  const hint = 'hint' in error ? error.hint : '';
  const message =
    messages[hint] ??
    messages[String(key)] ??
    (error.name === 'AuthRetryableFetchError' || /fetch|network/i.test(error.message)
      ? 'No hay conexión. Inténtalo cuando tengas red.'
      : failed);
  return new UserError(message);
}

const failed = 'No se ha podido completar. Inténtalo de nuevo.';

/** Throws the call's error in Spanish. */
function check({ error }: { error: AuthError | PostgrestError | null }) {
  if (error) throw toUserError(error);
}

/** The call's data, or its error in Spanish. */
function must<T>(result: { data: T; error: PostgrestError | null }): NonNullable<T> {
  check(result);
  if (result.data == null) throw new UserError(failed);
  return result.data;
}

export function createSupabaseAccount(client: SupabaseClient<Database>, db: SaviaDb): Account {
  let state: AccountState = { status: 'loading' };
  const listeners = new Set<() => void>();
  const set = (next: AccountState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  async function fetchMembership(userId: string): Promise<Membership | null> {
    const result = await client
      .from('members')
      .select('role, display_name, household_id, households(name)')
      .eq('user_id', userId)
      .maybeSingle();
    check(result);
    const data = result.data;
    if (!data) return null;
    return {
      userId,
      householdId: data.household_id,
      householdName: data.households.name,
      role: data.role as Role,
      displayName: data.display_name,
    };
  }

  /** Remembers the membership; data from a different household never mixes with it. */
  async function keep(membership: Membership) {
    const cached = await db.meta.get(membershipKey);
    const previous = cached && (JSON.parse(cached.value) as Membership);
    if (previous && previous.householdId !== membership.householdId) await db.clearSyncedData();
    await db.meta.put({ key: membershipKey, value: JSON.stringify(membership) });
  }

  /** Finishes what the sign-up form asked for: create the household, or join one. */
  async function settlePending(session: Session): Promise<string | undefined> {
    const pending = session.user.user_metadata as PendingHousehold;
    const displayName = pending.display_name ?? '';
    try {
      if (pending.household_name) await account.createHousehold(pending.household_name, displayName);
      else if (pending.invite_code) await account.joinHousehold(pending.invite_code, displayName);
      else return undefined;
    } catch (error) {
      await client.auth.updateUser({ data: { household_name: null, invite_code: null } });
      return error instanceof Error ? error.message : undefined;
    }
  }

  async function resolve(session: Session | null) {
    if (!session) return set({ status: 'signedOut' });
    const email = session.user.email ?? '';
    const cached = await db.meta.get(membershipKey);
    const known = cached && (JSON.parse(cached.value) as Membership);
    if (known?.userId === session.user.id) set({ status: 'ready', email, ...known });
    try {
      const membership = await fetchMembership(session.user.id);
      if (membership) {
        await keep(membership);
        return set({ status: 'ready', email, ...membership });
      }
      const error = await settlePending(session);
      if (state.status !== 'ready') set({ status: 'noHousehold', email, error });
    } catch {
      // Offline: keep the cached membership, if any.
      if (state.status !== 'ready') set({ status: 'noHousehold', email });
    }
  }

  client.auth.onAuthStateChange((event, session) => {
    // Token refreshes and profile updates do not change who is in which household.
    if (event !== 'INITIAL_SESSION' && event !== 'SIGNED_IN' && event !== 'SIGNED_OUT') return;
    if (event === 'SIGNED_IN' && state.status === 'ready' && state.userId === session?.user.id) return;
    // Outside the callback: Supabase calls made inside it would wait for it to end.
    setTimeout(() => void resolve(session));
  });

  async function currentUser() {
    const { session } = (await client.auth.getSession()).data;
    if (!session) throw new UserError(failed);
    return session.user;
  }

  async function joined(householdId: string) {
    const user = await currentUser();
    const membership = await fetchMembership(user.id);
    if (!membership || membership.householdId !== householdId) throw new UserError(failed);
    await keep(membership);
    set({ status: 'ready', email: user.email ?? '', ...membership });
  }

  const account: Account = {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async signIn(email, password) {
      check(await client.auth.signInWithPassword({ email, password }));
    },
    async signUp({ email, password, displayName, household }) {
      const pending: PendingHousehold = {
        display_name: displayName,
        ...('name' in household ? { household_name: household.name } : { invite_code: household.inviteCode }),
      };
      const result = await client.auth.signUp({
        email,
        password,
        options: { data: pending, emailRedirectTo: `${location.origin}/fincas` },
      });
      check(result);
      return result.data.session !== null;
    },
    async sendPasswordReset(email) {
      check(await client.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/nueva-contrasena` }));
    },
    async updatePassword(password) {
      check(await client.auth.updateUser({ password }));
    },
    async createHousehold(name, displayName) {
      await joined(must(await client.rpc('create_household', { household_name: name, display_name: displayName })));
    },
    async joinHousehold(inviteCode, displayName) {
      await joined(must(await client.rpc('join_household', { invite_code: inviteCode, display_name: displayName })));
    },
    async signOut() {
      await db.clearSyncedData();
      await db.meta.clear();
      check(await client.auth.signOut({ scope: 'local' }));
    },
    async members() {
      const me = await currentUser();
      const rows = must(await client.from('members').select('user_id, display_name, role').order('created_at'));
      return rows.map((row) => ({
        userId: row.user_id,
        displayName: row.display_name,
        role: row.role as Role,
        me: row.user_id === me.id,
      }));
    },
    async createInvite() {
      const [invite] = must(await client.rpc('create_invite'));
      return { code: invite.code, expiresAt: invite.expires_at };
    },
    async setRole(userId, role) {
      check(await client.rpc('set_member_role', { member_user_id: userId, new_role: role }));
      if (state.status === 'ready' && userId === state.userId)
        await resolve((await client.auth.getSession()).data.session);
    },
    async removeMember(userId) {
      check(await client.rpc('remove_member', { member_user_id: userId }));
    },
  };
  return account;
}
