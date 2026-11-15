import type { AccountId } from "../../../core/identity/account-id";
import type { Environment } from "../../entry/environment";
import type { AccessPolicy, Guard } from "./policy";
export class OptionalSession implements AccessPolicy<AccountId | undefined> {
  constructor(private readonly guard: Guard) {}
  principalFor(request: Request, environment: Environment): Promise<AccountId | undefined> {
    return this.guard.principalOf(request, environment);
  }
}
