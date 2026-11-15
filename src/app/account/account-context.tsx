import { type ReactNode, useContext, useEffect, useSyncExternalStore } from "react";
import { AccountScope } from "./account-scope";
import type { AccountSession } from "./session/account-session";
import type { Notice } from "./session/notice";
import type { AccountState } from "./session/state";
export type AccountProviderProps = {
  readonly session: AccountSession;
  readonly children: ReactNode;
};
export function AccountProvider({ session, children }: AccountProviderProps) {
  useEffect(() => void session.restore(), [session]);
  const scope = AccountScope.HERE;
  return <scope.context.Provider value={scope.held(session)}>{children}</scope.context.Provider>;
}
export function useAccountSession(): AccountSession {
  return useContext(AccountScope.HERE.context).value();
}
export function useAccount(): AccountState {
  const session = useAccountSession();
  return useSyncExternalStore(
    (listener) => session.subscribe(listener),
    () => session.state(),
  );
}
export function useNotice(): Notice {
  const session = useAccountSession();
  return useSyncExternalStore(
    (listener) => session.subscribe(listener),
    () => session.notice(),
  );
}
