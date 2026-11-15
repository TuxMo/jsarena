import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";
import type { LocalStore } from "./local-store";
import { SchemaRecordShape } from "./shapes/schema-record";
export class MotionPreference<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly SYSTEM = new MotionPreference("system");
  static readonly REDUCED = new MotionPreference("reduced");
  static readonly FULL = new MotionPreference("full");
  private constructor(name: Name) {
    super(name);
  }
  isReduced(systemPrefersReduced: boolean): boolean {
    const followsSystem = this.equals(MotionPreference.SYSTEM) && systemPrefersReduced;
    return followsSystem || this.equals(MotionPreference.REDUCED);
  }
}
export type MotionPreferenceName =
  | typeof MotionPreference.SYSTEM.name
  | typeof MotionPreference.REDUCED.name
  | typeof MotionPreference.FULL.name;
export class MotionPreferences extends Vocabulary<MotionPreference<MotionPreferenceName>> {
  static readonly ALL = new MotionPreferences([
    MotionPreference.SYSTEM,
    MotionPreference.REDUCED,
    MotionPreference.FULL,
  ]);
  private constructor(members: readonly MotionPreference<MotionPreferenceName>[]) {
    super(members);
  }
  find(candidate: unknown): MotionPreferenceName | undefined {
    return this.names().find((name) => name === candidate);
  }
}
export type Settings = { readonly motion: MotionPreferenceName };
export class SettingsBook {
  private static readonly KEY = "settings";
  private static readonly VERSION = 1;
  private static readonly SCHEMA = new SchemaRecordShape(SettingsBook.VERSION);
  readonly #store: LocalStore;
  constructor(store: LocalStore) {
    this.#store = store;
  }
  async load(): Promise<Settings> {
    const stored = SettingsBook.SCHEMA.field(await this.#store.read(SettingsBook.KEY), "motion");
    const motion = MotionPreferences.ALL.find(stored);
    return { motion: motion ?? MotionPreference.SYSTEM.name };
  }
  save(settings: Settings): Promise<boolean> {
    return this.#store.write(SettingsBook.KEY, {
      schemaVersion: SettingsBook.VERSION,
      ...settings,
    });
  }
}
