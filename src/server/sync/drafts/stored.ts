import { Draft, type DraftState } from "../../../core/versions/draft";
import type { VersionIndex } from "../../../core/versions/draft-versions";
import type { DraftEdit } from "./commit";

export class StoredDraft {
  constructor(
    private readonly draft: DraftState,
    private readonly revision: number,
  ) {}

  static empty(incoming: DraftState): StoredDraft {
    const { key, schemaVersion } = incoming;
    return new StoredDraft({ key, schemaVersion, versionIds: [], forkSource: undefined }, 0);
  }

  versionIdsWith(incoming: DraftState): string[] {
    return [...new Set([...this.draft.versionIds, ...incoming.versionIds])];
  }

  edit(incoming: DraftState, index: VersionIndex): DraftEdit {
    const { draft, dropped } = new Draft(this.draft).merge(new Draft(incoming), index);
    return { merged: draft.state(), dropped, revision: this.revision };
  }
}
