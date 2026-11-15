import type { AccountId } from "../../core/identity/account-id";
import { Handle } from "../../core/identity/handle";
import { AccessProblem } from "../../core/problems/code";
import type { Clock } from "../platform/clock";
import { FailureMapper } from "../problems/failure-mapper";
import type { RateEvents } from "../rate/events";
import { RatePolicy } from "../rate/policy";
import type { AccountRepository } from "./repository";

export class AccountService {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly rates: RateEvents,
  ) {}
  profile(account: AccountId) {
    return this.accounts.profile(account);
  }
  changeHandle(account: AccountId, requested: string, clock: Clock) {
    const failures = FailureMapper.storing(AccessProblem.DATABASE_FAILED);
    return failures.around(() => this.change(account, requested, clock.now()));
  }
  private async change(account: AccountId, requested: string, now: number) {
    await this.rates.admit(account, RatePolicy.HANDLE, now);
    const handle = Handle.claim(requested).key();
    await this.accounts.claimHandle(account, handle, now);
    return { handle };
  }
}
