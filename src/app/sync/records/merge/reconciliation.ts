import { Draft, type DraftState, type MergedDraft } from "../../../../core/versions/draft";
import type { StrategyVersion } from "../../../../core/versions/version";
import type { Held } from "./held";

export class Reconciliation {
  readonly #local: Held;
  readonly #remote: Held;

  constructor(local: Held, remote: Held) {
    this.#local = local;
    this.#remote = remote;
  }

  merged(): DraftState {
    const { draft } = this.#union();
    return draft.state();
  }

  changesLocal(): boolean {
    const held = this.#local.versionIds();
    const { versionIds } = this.merged();
    return versionIds.join() !== held.join();
  }

  mergedVersions(): readonly StrategyVersion[] {
    const { versionIds } = this.merged();
    return versionIds.map((id) => this.#find(id));
  }

  uploads(): readonly StrategyVersion[] {
    const { versionIds } = this.merged();
    const missing = versionIds.filter((id) => !this.#remote.lists(id));
    return missing.map((id) => this.#find(id));
  }

  #union(): MergedDraft {
    const index = this.#local.indexWith(this.#remote);
    return new Draft(this.#local.draft()).merge(new Draft(this.#remote.draft()), index);
  }

  #find(id: string): StrategyVersion {
    return (this.#remote.version(id) ?? this.#local.version(id)) as StrategyVersion;
  }
}
