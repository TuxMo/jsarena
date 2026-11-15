import type { AccountId } from "../../core/identity/account-id";
import type { RatePolicy } from "./policy";
export class RateEventRow {
  constructor(
    private readonly account: AccountId,
    private readonly policy: RatePolicy,
  ) {}
  values(id: string, at: number) {
    return { id, userId: this.account.value(), bucket: this.policy.bucket(), at: new Date(at) };
  }
}
