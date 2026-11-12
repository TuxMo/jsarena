import type { LanguageId } from "../contracts/strategy";
import { type Draft, readDraft } from "./draft";
import type { LocalStore } from "./local-store";

const LEARN_PREFIX = "learn:";
const BATTLE_PREFIX = "battle:";

export class DraftBook {
  readonly #store: LocalStore;

  constructor(store: LocalStore) {
    this.#store = store;
  }

  async learnDraft(challengeId: string, language: LanguageId): Promise<Draft | undefined> {
    return readDraft(await this.#store.read(learnKey(challengeId, language)));
  }

  saveLearnDraft(challengeId: string, draft: Draft): Promise<boolean> {
    return this.#store.write(learnKey(challengeId, draft.strategy.language), draft);
  }

  async battleDraft(draftId: string): Promise<Draft | undefined> {
    return readDraft(await this.#store.read(BATTLE_PREFIX + draftId));
  }

  saveBattleDraft(draftId: string, draft: Draft): Promise<boolean> {
    return this.#store.write(BATTLE_PREFIX + draftId, draft);
  }
}

function learnKey(challengeId: string, language: LanguageId): string {
  return `${LEARN_PREFIX}${challengeId}:${language}`;
}
