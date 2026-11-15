import { Scope } from "../scope/scope";
import type { AccountSession } from "./session/account-session";
export class AccountScope extends Scope<AccountSession> {
  static readonly HERE = new AccountScope("The account is not available outside the app");
}
