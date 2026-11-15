import type { AccountId } from "../../../core/identity/account-id";
export type Filing = {
  readonly reporter: AccountId;
  readonly kind: string;
  readonly target: string;
  readonly reason: string;
  readonly now: number;
};
export type Complaint = Omit<Filing, "now">;
