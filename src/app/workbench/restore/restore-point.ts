import type { Draft } from "../../../core/storage/draft";

export class RestorePoint {
  private static readonly LAST_VERSION = 1;
  constructor(private readonly draft: Draft) {}
  isAvailable(): boolean {
    return this.draft.history.length > 0;
  }
  isLastStep(): boolean {
    return this.draft.history.length === RestorePoint.LAST_VERSION;
  }
}
