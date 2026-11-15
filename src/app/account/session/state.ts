import type { AccountId } from "../../../core/identity/account-id";
import { FailedRequest } from "../../api/failed-request";
import { ApiFailure } from "../../api/failure";
import { type HandleStanding, UnknownHandle } from "../handle/handle-standing";

export interface AccountState {
  isSignedIn(): boolean;
  idText(): string | undefined;
  standing(): HandleStanding;
  require(): void;
  withHandle(handle: string | null): AccountState;
}

export class Anonymous implements AccountState {
  isSignedIn(): boolean {
    return false;
  }

  idText(): undefined {
    return undefined;
  }

  standing(): HandleStanding {
    return new UnknownHandle();
  }

  require(): void {
    throw new FailedRequest(ApiFailure.SESSION_ENDED);
  }

  withHandle(): AccountState {
    return this;
  }
}

export class SignedIn implements AccountState {
  constructor(
    private readonly accountId: AccountId,
    private readonly handle: HandleStanding,
  ) {}

  static entering(accountId: AccountId): SignedIn {
    return new SignedIn(accountId, new UnknownHandle());
  }

  isSignedIn(): boolean {
    return true;
  }

  idText(): string {
    return this.accountId.value();
  }

  standing(): HandleStanding {
    return this.handle;
  }

  require(): void {}

  withHandle(handle: string | null): AccountState {
    return new SignedIn(this.accountId, this.handle.learn(handle));
  }
}
