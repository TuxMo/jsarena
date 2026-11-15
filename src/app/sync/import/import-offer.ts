import type { LocalStore } from "../../../core/storage/local-store";
import { AccountFlags } from "../../../core/storage/sync/account-flag";
export class ImportOffer {
  readonly #declined: AccountFlags;
  readonly #accepted: AccountFlags;
  private constructor(declined: AccountFlags, accepted: AccountFlags) {
    this.#declined = declined;
    this.#accepted = accepted;
  }
  static over(store: LocalStore): ImportOffer {
    return new ImportOffer(AccountFlags.importDeclined(store), AccountFlags.importAccepted(store));
  }
  async isSettled(accountId: string): Promise<boolean> {
    return (await this.#declined.isSet(accountId)) || (await this.#accepted.isSet(accountId));
  }
  async isPending(accountId: string, localKeys: readonly string[]): Promise<boolean> {
    return localKeys.length > 0 && !(await this.isSettled(accountId));
  }
  accept(accountId: string): Promise<boolean> {
    return this.#accepted.set(accountId);
  }
  decline(accountId: string): Promise<boolean> {
    return this.#declined.set(accountId);
  }
}
