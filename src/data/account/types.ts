// The person using the app and their household. Screens reach it through
// useAccount(); with no server configured it stays in local mode, as in v0.3.

import type { Id, Role } from '../../domain/types';

export type Membership = { userId: Id; householdId: Id; householdName: string; role: Role; displayName: string };

export type AccountState =
  | { status: 'loading' }
  /** No server configured: the data stays on this phone and nobody signs in. */
  | { status: 'local' }
  | { status: 'signedOut' }
  /** Signed in, but not in a household yet; `error` says why joining failed. */
  | { status: 'noHousehold'; email: string; error?: string }
  | ({ status: 'ready'; email: string } & Membership);

export type Member = { userId: Id; displayName: string; role: Role; me: boolean };

export type Invite = { code: string; expiresAt: string };

/** What a new account does once created: start a household, or join one with a code. */
export type NewAccount = {
  email: string;
  password: string;
  displayName: string;
  household: { name: string } | { inviteCode: string };
};

export interface Account {
  getState(): AccountState;
  subscribe(listener: () => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  /** Returns false when the account must be confirmed from an email first. */
  signUp(input: NewAccount): Promise<boolean>;
  /** Sends an email with a link to /nueva-contrasena. */
  sendPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  createHousehold(name: string, displayName: string): Promise<void>;
  joinHousehold(inviteCode: string, displayName: string): Promise<void>;
  /** Signs out and deletes this household's data from the phone. */
  signOut(): Promise<void>;
  members(): Promise<Member[]>;
  createInvite(): Promise<Invite>;
  setRole(userId: Id, role: Role): Promise<void>;
  removeMember(userId: Id): Promise<void>;
}
