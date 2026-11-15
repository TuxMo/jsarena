import type { DraftState } from "../../../core/versions/draft";

type DraftFork = { readonly itemId: string; readonly revision: number } | null;

type DraftContent = {
  readonly schemaVersion: number;
  readonly versionIds: readonly string[];
  readonly forkSource: DraftFork;
};

type DraftRecord = DraftContent & { readonly key: string };

export class DraftTransfer {
  private constructor(private readonly draft: DraftState) {}

  static fromRequest(key: string, content: DraftContent): DraftTransfer {
    const { schemaVersion, versionIds, forkSource } = content;
    return new DraftTransfer({
      key,
      schemaVersion,
      versionIds,
      forkSource: forkSource ?? undefined,
    });
  }

  static of(draft: DraftState): DraftTransfer {
    return new DraftTransfer(draft);
  }

  state(): DraftState {
    return this.draft;
  }

  record(): DraftRecord {
    const { key, schemaVersion, versionIds, forkSource } = this.draft;
    return { key, schemaVersion, versionIds, forkSource: forkSource ?? null };
  }
}

export class DraftPage {
  constructor(
    private readonly drafts: readonly DraftState[],
    private readonly nextCursor: string | null,
  ) {}

  record() {
    const drafts = this.drafts.map((draft) => DraftTransfer.of(draft).record());
    return { drafts, nextCursor: this.nextCursor };
  }
}
