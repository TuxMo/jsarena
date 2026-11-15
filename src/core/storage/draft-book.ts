import type { LanguageId } from "../contracts/strategy";
import { DraftKey } from "../versions/draft-key";
import type { Draft } from "./draft";
import type { LocalStore } from "./local-store";
import type { SavedListener } from "./saved-listener";
import { LocalDraftShape } from "./shapes/draft";
export class DraftBook {
  readonly #store: LocalStore;
  readonly #saved: SavedListener;
  constructor(store: LocalStore, saved: SavedListener) {
    this.#store = store;
    this.#saved = saved;
  }
  learnDraft(challengeId: string, language: LanguageId): Promise<Draft | undefined> {
    return this.#read(DraftKey.learn(challengeId, language).value());
  }
  saveLearnDraft(challengeId: string, draft: Draft): Promise<boolean> {
    const { strategy } = draft;
    return this.#save(DraftKey.learn(challengeId, strategy.language).value(), draft);
  }
  battleDraft(draftId: string): Promise<Draft | undefined> {
    return this.#read(DraftKey.battle(draftId).value());
  }
  saveBattleDraft(draftId: string, draft: Draft): Promise<boolean> {
    return this.#save(DraftKey.battle(draftId).value(), draft);
  }
  async #read(key: string): Promise<Draft | undefined> {
    return new LocalDraftShape().stored(await this.#store.read(key));
  }
  async #save(key: string, draft: Draft): Promise<boolean> {
    const stored = await this.#store.write(key, draft);
    if (stored) {
      this.#saved(key);
    }
    return stored;
  }
}
