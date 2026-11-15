import { ProgressKeyShape } from "../../../core/versions/progress-key";
import type { LanguageSet } from "./language-set";
import type { LocalProgress } from "./local-progress";
import { Remembered } from "./remembered";
import type { RemoteProgress } from "./remote-progress";
export class ProgressSync {
  readonly #local: LocalProgress;
  readonly #remote: RemoteProgress;
  constructor(local: LocalProgress, remote: RemoteProgress) {
    this.#local = local;
    this.#remote = remote;
  }
  keys(): Promise<readonly string[]> {
    return this.#local.keys();
  }
  async push(keys: readonly string[]): Promise<void> {
    for (const key of keys.filter((key) => new ProgressKeyShape().accepts(key))) {
      await this.#settle(key, Remembered.absent());
    }
  }
  async pull(): Promise<void> {
    for (const entry of await this.#remote.entries()) {
      await this.#settle(entry.key(), entry);
    }
  }
  async #settle(key: string, remote: Remembered): Promise<void> {
    const local = await this.#local.languages(key);
    const merged = local.unite(remote.languages());
    await this.#keepLocally(key, local, merged);
    await this.#keepRemotely(key, merged, remote);
  }
  async #keepLocally(key: string, local: LanguageSet, merged: LanguageSet): Promise<void> {
    if (!local.holdsAll(merged)) {
      await this.#local.adopt(key, merged);
    }
  }
  async #keepRemotely(key: string, merged: LanguageSet, remote: Remembered): Promise<void> {
    if (!remote.holdsAll(merged)) {
      const stored = await this.#remote.put(key, merged, remote.savedAt());
      await this.#again(key, merged, stored);
    }
  }
  async #again(key: string, merged: LanguageSet, stored: Remembered | undefined): Promise<void> {
    if (stored !== undefined && !stored.holdsAll(merged)) {
      await this.#settle(key, stored);
    }
  }
}
