import type { Draft } from "../../core/storage/draft";
import { DraftSlot } from "./draft-slot";
import type { DraftSource } from "./draft-source";
import type { DraftState } from "./draft-state";
import { LoadedDraft } from "./loaded-draft";

export type ArriveDraft = (next: (state: DraftState) => DraftState) => void;

export class DraftLoading {
  #current = true;
  constructor(private readonly source: DraftSource) {}
  start(arrive: ArriveDraft): () => void {
    const stored = this.source.load();
    const resolved = stored.then((draft) => this.#loaded(draft));
    void resolved.then((loaded) => this.#arrive(loaded, arrive));
    return () => {
      this.#current = false;
    };
  }
  async #loaded(stored: Draft | undefined): Promise<LoadedDraft> {
    if (stored) {
      return new LoadedDraft(DraftSlot.stored(this.source, stored), stored);
    }
    const fallback = await this.source.fallback();
    return new LoadedDraft(DraftSlot.unsaved(this.source), fallback);
  }
  #arrive(loaded: LoadedDraft, arrive: ArriveDraft): void {
    if (this.#current) {
      arrive((state) => state.arrived(loaded));
    }
  }
}
