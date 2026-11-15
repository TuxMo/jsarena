import type { StoredProgress } from "./row";

export class ProgressPage {
  constructor(
    private readonly entries: readonly StoredProgress[],
    private readonly nextCursor: string | null,
  ) {}

  record() {
    return { progress: this.entries, nextCursor: this.nextCursor };
  }
}
