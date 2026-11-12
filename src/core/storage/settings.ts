import type { LocalStore } from "./local-store";
import { isRecord } from "./validation";

const SETTINGS_KEY = "settings";
const SETTINGS_SCHEMA_VERSION = 1;

export const MOTION = { system: "system", reduced: "reduced", full: "full" } as const;

export type MotionPreference = (typeof MOTION)[keyof typeof MOTION];

export const MOTION_PREFERENCES: readonly MotionPreference[] = Object.values(MOTION);

export type Settings = { readonly motion: MotionPreference };

export const DEFAULT_SETTINGS: Settings = { motion: MOTION.system };

export class SettingsBook {
  readonly #store: LocalStore;

  constructor(store: LocalStore) {
    this.#store = store;
  }

  async load(): Promise<Settings> {
    const record = await this.#store.read(SETTINGS_KEY);
    const current = isRecord(record) && record.schemaVersion === SETTINGS_SCHEMA_VERSION;
    const motion = current
      ? MOTION_PREFERENCES.find((preference) => preference === record.motion)
      : undefined;
    return motion === undefined ? DEFAULT_SETTINGS : { motion };
  }

  save(settings: Settings): Promise<boolean> {
    return this.#store.write(SETTINGS_KEY, { schemaVersion: SETTINGS_SCHEMA_VERSION, ...settings });
  }
}
