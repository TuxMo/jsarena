import type { AccountId } from "../../../core/identity/account-id";
import type { PinnedFields } from "../../../core/ranked/pinned-revision";

export type ReplayRequest = {
  readonly callerId: AccountId;
  readonly challengeId: string;
  readonly replay: unknown;
  readonly challenger: PinnedFields;
  readonly opponent: PinnedFields;
};
