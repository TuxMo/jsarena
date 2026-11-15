import { useAccount } from "../../account/account-context";
import { CurrentStatus } from "./current-status";
import { ImportOfferPanel } from "./import-offer-panel";
import { useSyncSession } from "./use-sync-session";

export function SyncPanel() {
  const account = useAccount();
  const choice = useSyncSession();
  if (!account.isSignedIn()) {
    return null;
  }
  return choice.isPending() ? <ImportOfferPanel choice={choice} /> : <CurrentStatus />;
}
