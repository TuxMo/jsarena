import type { Draft } from "../../core/storage/draft";
import type { DraftSource } from "./draft-source";
export class DraftSlot {
  static stored(source: DraftSource, draft: Draft): DraftSlot {
    return new DraftSlot(source, draft);
  }
  static unsaved(source: DraftSource): DraftSlot {
    return new DraftSlot(source, undefined);
  }
  private constructor(
    private readonly source: DraftSource,
    private readonly saved: Draft | undefined,
  ) {}
  shows(source: DraftSource): boolean {
    return this.source === source;
  }
  save(draft: Draft): void {
    if (draft !== this.saved) {
      void this.source.save(draft);
    }
  }
}
