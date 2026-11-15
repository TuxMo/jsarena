import type { Draft } from "../../../core/storage/draft";
import type { LocalStore } from "../../../core/storage/local-store";
import { LocalDraftShape } from "../../../core/storage/shapes/draft";
import { DraftKeyShape } from "../../../core/versions/draft-key";

export class LocalDrafts {
  readonly #store: LocalStore;

  constructor(store: LocalStore) {
    this.#store = store;
  }

  async read(key: string): Promise<Draft | undefined> {
    return new LocalDraftShape().stored(await this.#store.read(key));
  }

  write(key: string, draft: Draft): Promise<boolean> {
    return this.#store.write(key, draft);
  }

  async keys(): Promise<readonly string[]> {
    return (await this.#store.keys()).filter((key) => new DraftKeyShape().accepts(key));
  }
}
