import type { AppearanceIdentity } from "../../core/contracts/appearance";
import type { LoadedDraft } from "./loaded-draft";

export class RerollMemory {
  static readonly NONE = new RerollMemory(undefined);
  private constructor(private readonly appearance: AppearanceIdentity | undefined) {}
  remembering(appearance: AppearanceIdentity): RerollMemory {
    return new RerollMemory(appearance);
  }
  canUndo(): boolean {
    return this.appearance !== undefined;
  }
  undo(loaded: LoadedDraft, now: number): LoadedDraft {
    return this.appearance === undefined ? loaded : loaded.reappeared(this.appearance, now);
  }
}
