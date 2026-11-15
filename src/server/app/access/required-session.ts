import type { AccountId } from "../../../core/identity/account-id";
import { AccessProblem } from "../../../core/problems/code";
import type { Environment } from "../../entry/environment";
import { ApiError } from "../../problems/api-error";
import type { AccessPolicy, Guard } from "./policy";
export class RequiredSession implements AccessPolicy<AccountId> {
  constructor(private readonly guard: Guard) {}
  async principalFor(request: Request, environment: Environment): Promise<AccountId> {
    const principal = await this.guard.principalOf(request, environment);
    if (principal === undefined) {
      throw ApiError.of(AccessProblem.AUTH_REQUIRED);
    }
    return principal;
  }
}
