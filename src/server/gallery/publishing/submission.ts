import type { AccountId } from "../../../core/identity/account-id";
export type Submission<Body> = {
  readonly ownerId: AccountId;
  readonly body: Body;
  readonly now: number;
};
export type Offering<Body> = Omit<Submission<Body>, "now">;
export type Published = { readonly itemId: string; readonly revision: number };
