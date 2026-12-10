import { createContext, useContext, useSyncExternalStore } from 'react';
import type { Account, AccountState } from './types';

/** Provide with `<AccountContext value={account}>` at the root (and in tests). */
export const AccountContext = createContext<Account | null>(null);

export function useAccount(): { account: Account; state: AccountState } {
  const account = useContext(AccountContext);
  if (!account) throw new Error('useAccount needs an AccountContext above it');
  const state = useSyncExternalStore(account.subscribe, account.getState);
  return { account, state };
}
