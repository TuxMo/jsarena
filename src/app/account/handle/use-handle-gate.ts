import { useFlag } from "../../state/use-flag";
import { useAccount } from "../account-context";
import { HandleEntry, HandleGateControls } from "./handle-gate-controls";
export function useHandleGate(onReady: () => void): HandleGateControls {
  const account = useAccount();
  const asking = useFlag();
  return new HandleGateControls(asking, new HandleEntry(account.standing(), onReady));
}
