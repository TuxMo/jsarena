import { useEffect, useState } from "react";
import { useAccount } from "../../account/account-context";
import { useServices } from "../../services/services";
import { ImportChoice } from "./import-choice";
import { OfferStart } from "./offer-start";
import { OfferState } from "./offer-state";
import { OfferView } from "./offer-view";

export function useSyncSession(): ImportChoice {
  const { sync } = useServices();
  const accountId = useAccount().idText();
  const [offer, change] = useState(OfferState.NONE);
  useEffect(() => new OfferStart(sync, accountId).begin(change), [sync, accountId]);
  return new ImportChoice(sync, new OfferView(offer.isPendingFor(accountId), change));
}
