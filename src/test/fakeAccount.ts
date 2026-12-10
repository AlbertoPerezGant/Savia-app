import { vi } from 'vitest';
import type { Account, AccountState, Member } from '../data/account/types';

const members: Member[] = [
  { userId: 'u-ana', displayName: 'Ana', role: 'admin', me: true },
  { userId: 'u-luis', displayName: 'Luis', role: 'member', me: false },
];

/** An account whose state tests set, with every call a spy. */
export function fakeAccount(initial: AccountState = { status: 'signedOut' }) {
  let state = initial;
  const listeners = new Set<() => void>();
  const account = {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    signIn: vi.fn(async () => {}),
    signUp: vi.fn(async () => true),
    sendPasswordReset: vi.fn(async () => {}),
    updatePassword: vi.fn(async () => {}),
    createHousehold: vi.fn(async () => {}),
    joinHousehold: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    members: vi.fn(async () => members),
    createInvite: vi.fn(async () => ({ code: 'K7QM2XPA', expiresAt: '2026-12-17T10:00:00Z' })),
    setRole: vi.fn(async () => {}),
    removeMember: vi.fn(async () => {}),
    /** Changes the state as the real account would after a call. */
    set(next: AccountState) {
      state = next;
      listeners.forEach((listener) => listener());
    },
  } satisfies Account & { set(next: AccountState): void };
  return account;
}

export const readyState: Extract<AccountState, { status: 'ready' }> = {
  status: 'ready',
  email: 'ana@example.test',
  userId: 'u-ana',
  householdId: 'h-1',
  householdName: 'Familia de ejemplo',
  role: 'admin',
  displayName: 'Ana',
};
