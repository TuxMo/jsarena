import { CURRENT_GENERATOR_VERSION } from "../appearance/catalog";
import type { AppearanceIdentity } from "../contracts/appearance";
import type { LocalStore } from "./local-store";
import { isAppearanceIdentity, isRecord } from "./validation";

const PROFILE_KEY = "profile";
const PROFILE_SCHEMA_VERSION = 1;

type Lookup = () => Promise<AppearanceIdentity>;

export class ProfileBook {
  readonly #store: LocalStore;
  #lookup: Lookup;

  constructor(store: LocalStore, entropy: () => number) {
    this.#store = store;
    this.#lookup = singleFlight(() => this.#readOrCreate(entropy));
  }

  appearance(): Promise<AppearanceIdentity> {
    return this.#lookup();
  }

  saveAppearance(appearance: AppearanceIdentity): Promise<boolean> {
    this.#lookup = () => Promise.resolve(appearance);
    return this.#store.write(PROFILE_KEY, { schemaVersion: PROFILE_SCHEMA_VERSION, appearance });
  }

  async #readOrCreate(entropy: () => number): Promise<AppearanceIdentity> {
    const stored = storedAppearance(await this.#store.read(PROFILE_KEY));
    return stored ?? this.#create(entropy);
  }

  async #create(entropy: () => number): Promise<AppearanceIdentity> {
    const created = { seed: entropy() >>> 0, generatorVersion: CURRENT_GENERATOR_VERSION };
    await this.saveAppearance(created);
    return created;
  }
}

function singleFlight(lookup: Lookup): Lookup {
  let pending: Promise<AppearanceIdentity> | undefined;
  return () => {
    pending ??= lookup().catch((error: unknown) => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}

function storedAppearance(record: unknown): AppearanceIdentity | undefined {
  const current = isRecord(record) && record.schemaVersion === PROFILE_SCHEMA_VERSION;
  return current && isAppearanceIdentity(record.appearance) ? record.appearance : undefined;
}
