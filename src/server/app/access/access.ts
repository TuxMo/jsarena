import type { AccountId } from "../../../core/identity/account-id";
import { OptionalSession } from "./optional-session";
import { OwnerOnly } from "./owner-only";
import type { AccessPolicy, Guard } from "./policy";
import { PublicAccess } from "./public";
import { RequiredSession } from "./required-session";
export class Access {
  constructor(
    private readonly sessions: Guard,
    private readonly owners: Guard,
  ) {}
  required(): AccessPolicy<AccountId> {
    return new RequiredSession(this.sessions);
  }
  optional(): AccessPolicy<AccountId | undefined> {
    return new OptionalSession(this.sessions);
  }
  owner(): AccessPolicy<AccountId> {
    return new OwnerOnly(this.owners);
  }
  open(): AccessPolicy<undefined> {
    return new PublicAccess();
  }
}
