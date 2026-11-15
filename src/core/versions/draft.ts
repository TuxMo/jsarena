import { DraftVersions, type VersionIndex } from "./draft-versions";

export type ForkSource = { readonly itemId: string; readonly revision: number };

export type DraftState = {
  readonly key: string;
  readonly schemaVersion: number;
  readonly versionIds: readonly string[];
  readonly forkSource: ForkSource | undefined;
};

export type MergedDraft = { readonly draft: Draft; readonly dropped: readonly string[] };

export class Draft {
  readonly #state: DraftState;

  constructor(state: DraftState) {
    this.#state = state;
  }

  state(): DraftState {
    return this.#state;
  }

  merge(other: Draft, index: VersionIndex): MergedDraft {
    const ranked = this.#ranked(other, index);
    const draft = new Draft({ ...this.#combined(other), versionIds: ranked.keptIds() });
    return { draft, dropped: ranked.droppedIds() };
  }

  #ranked(other: Draft, index: VersionIndex): DraftVersions {
    const ids = [...this.#versionIds(), ...other.#versionIds()];
    return DraftVersions.resolve(ids, index).newestFirst();
  }

  #combined(other: Draft): Omit<DraftState, "versionIds"> {
    const { key, schemaVersion } = this.#state;
    const theirs = other.#state;
    return {
      key,
      schemaVersion: Math.max(schemaVersion, theirs.schemaVersion),
      forkSource: this.#earlierFork(theirs.forkSource),
    };
  }

  #earlierFork(theirs: ForkSource | undefined): ForkSource | undefined {
    const mine = this.#state.forkSource;
    const bothForked = mine !== undefined && theirs !== undefined;
    return bothForked ? this.#earlier(mine, theirs) : (mine ?? theirs);
  }

  #earlier(first: ForkSource, second: ForkSource): ForkSource {
    const sameItem = first.itemId === second.itemId;
    const firstIsEarlier = sameItem
      ? first.revision <= second.revision
      : first.itemId < second.itemId;
    return firstIsEarlier ? first : second;
  }

  #versionIds(): readonly string[] {
    return this.#state.versionIds;
  }
}
