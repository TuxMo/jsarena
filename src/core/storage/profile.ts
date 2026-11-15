import { GeneratorVersion } from "../appearance/catalog";
import type { AppearanceIdentity } from "../contracts/appearance";
import type { LocalStore } from "./local-store";
import { SchemaRecordShape } from "./shapes/schema-record";
import { AppearanceIdentityShape } from "./shapes/strategy";

class SingleFlight<Value> {
  #pending: Promise<Value> | undefined;
  constructor(private readonly task: () => Promise<Value>) {}
  run(): Promise<Value> {
    this.#pending ??= this.task().catch((error: unknown) => {
      this.#pending = undefined;
      throw error;
    });
    return this.#pending;
  }
}
export class ProfileBook {
  private static readonly KEY = "profile";
  private static readonly VERSION = 1;
  readonly #store: LocalStore;
  #flight: SingleFlight<AppearanceIdentity>;
  constructor(store: LocalStore, entropy: () => number) {
    this.#store = store;
    this.#flight = new SingleFlight(() => this.#readOrCreate(entropy));
  }
  appearance(): Promise<AppearanceIdentity> {
    return this.#flight.run();
  }
  saveAppearance(appearance: AppearanceIdentity): Promise<boolean> {
    this.#flight = new SingleFlight(() => Promise.resolve(appearance));
    const record = { schemaVersion: ProfileBook.VERSION, appearance };
    return this.#store.write(ProfileBook.KEY, record);
  }
  async #readOrCreate(entropy: () => number): Promise<AppearanceIdentity> {
    const stored = this.#stored(await this.#store.read(ProfileBook.KEY));
    return stored ?? this.#create(entropy);
  }
  async #create(entropy: () => number): Promise<AppearanceIdentity> {
    const created = { seed: entropy() >>> 0, generatorVersion: GeneratorVersion.CURRENT.value() };
    await this.saveAppearance(created);
    return created;
  }
  #stored(raw: unknown): AppearanceIdentity | undefined {
    const carried = new SchemaRecordShape(ProfileBook.VERSION).field(raw, "appearance");
    const parsed = new AppearanceIdentityShape().parse(carried);
    return parsed.isAccepted() ? parsed.value() : undefined;
  }
}
