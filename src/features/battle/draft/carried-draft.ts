import type { Draft } from "../../../core/storage/draft";
import { LocalDraftShape } from "../../../core/storage/shapes/draft";

export class CarriedDraft {
  constructor(private readonly navigationState: unknown) {}

  draft(): Draft | undefined {
    const carried = this.navigationState as { draft?: unknown } | null;
    return new LocalDraftShape().stored(carried?.draft);
  }
}
