import EN from "../../core/ui/locale/frame.en.json";
import { RankedSetup } from "../../features/ranked/setup/ranked-setup";
import { useAccount } from "../account/account-context";
import { RequiresHandle } from "../account/requires-handle";
import { RequiresSession } from "../account/requires-session";
import { useServices } from "../services/services";

export function RankedSection() {
  const { client } = useServices();
  const account = useAccount();
  const standing = account.standing();
  return (
    <RequiresSession action={EN.account.rankedAction}>
      <RequiresHandle action={EN.account.rankedAction}>
        <RankedSetup client={client} handle={standing.handleOrNone()} />
      </RequiresHandle>
    </RequiresSession>
  );
}
