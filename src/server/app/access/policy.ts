import type { AccountId } from "../../../core/identity/account-id";
import type { Environment } from "../../entry/environment";
export interface Guard {
  principalOf(request: Request, environment: Environment): Promise<AccountId | undefined>;
}
export interface AccessPolicy<Principal> {
  principalFor(request: Request, environment: Environment): Promise<Principal>;
}
