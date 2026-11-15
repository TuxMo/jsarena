import { AccountId } from "../../identity/account-id";
import type { LocalStore } from "../local-store";
import { SchemaRecordShape } from "../shapes/schema-record";
import { DurableRecord } from "./durable-record";

export type FlagSpec = {
  readonly store: LocalStore;
  readonly key: string;
  readonly field: string;
};
type Stored = { readonly schemaVersion: number; readonly [field: string]: unknown };
export class AccountFlag {
  private static readonly VERSION = 1;
  private static readonly SIGNED_IN_KEY = "sync:signed-in-hint";
  private static readonly SIGNED_IN_FIELD = "signedIn";
  readonly #record: DurableRecord<Stored>;
  readonly #field: string;
  constructor(spec: FlagSpec) {
    const { store, key, field } = spec;
    this.#field = field;
    const parse = (raw: unknown) => this.#parse(raw);
    this.#record = new DurableRecord({ store, key, parse, empty: this.#stored(false) });
  }
  static signedInHint(store: LocalStore): AccountFlag {
    return new AccountFlag({
      store,
      key: AccountFlag.SIGNED_IN_KEY,
      field: AccountFlag.SIGNED_IN_FIELD,
    });
  }
  async isSet(): Promise<boolean> {
    return (await this.#record.read())[this.#field] === true;
  }
  set(): Promise<boolean> {
    return this.#record.write(this.#stored(true));
  }
  clear(): Promise<boolean> {
    return this.#record.write(this.#stored(false));
  }
  #stored(value: boolean): Stored {
    return { schemaVersion: AccountFlag.VERSION, [this.#field]: value };
  }
  #parse(raw: unknown): Stored | undefined {
    const record = new SchemaRecordShape(AccountFlag.VERSION).parse(raw);
    const set = record.isAccepted() && record.value()[this.#field] === true;
    return set ? this.#stored(true) : undefined;
  }
}
export class AccountFlags {
  private static readonly DECLINED_PREFIX = "sync:import-declined:";
  private static readonly DECLINED_FIELD = "declined";
  private static readonly ACCEPTED_PREFIX = "sync:import-accepted:";
  private static readonly ACCEPTED_FIELD = "accepted";
  readonly #spec: FlagSpec;
  readonly #known = new Map<string, AccountFlag>();
  constructor(spec: FlagSpec) {
    this.#spec = spec;
  }
  static importDeclined(store: LocalStore): AccountFlags {
    return new AccountFlags({
      store,
      key: AccountFlags.DECLINED_PREFIX,
      field: AccountFlags.DECLINED_FIELD,
    });
  }
  static importAccepted(store: LocalStore): AccountFlags {
    return new AccountFlags({
      store,
      key: AccountFlags.ACCEPTED_PREFIX,
      field: AccountFlags.ACCEPTED_FIELD,
    });
  }
  async isSet(accountId: string): Promise<boolean> {
    return this.#flag(accountId).isSet();
  }
  async set(accountId: string): Promise<boolean> {
    return this.#flag(accountId).set();
  }
  #flag(accountId: string): AccountFlag {
    const id = AccountId.parse(accountId).value();
    const flag =
      this.#known.get(id) ?? new AccountFlag({ ...this.#spec, key: this.#spec.key + id });
    this.#known.set(id, flag);
    return flag;
  }
}
