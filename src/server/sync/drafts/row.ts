import type { DraftState, ForkSource } from "../../../core/versions/draft";
import type { DraftLinks } from "./links";
import { StoredDraft } from "./stored";

export type DraftData = {
  readonly key: string;
  readonly schemaVersion: number;
  readonly revision: number;
  readonly forkItemId: string | null;
  readonly forkRevision: number | null;
};

export class DraftRow {
  constructor(
    private readonly data: DraftData,
    private readonly links: DraftLinks,
  ) {}

  state(): DraftState {
    const { key, schemaVersion } = this.data;
    return { key, schemaVersion, versionIds: this.links.idsOf(key), forkSource: this.fork() };
  }

  stored(): StoredDraft {
    return new StoredDraft(this.state(), this.data.revision);
  }

  private fork(): ForkSource | undefined {
    const { forkItemId, forkRevision } = this.data;
    return forkItemId === null || forkRevision === null
      ? undefined
      : { itemId: forkItemId, revision: forkRevision };
  }
}
