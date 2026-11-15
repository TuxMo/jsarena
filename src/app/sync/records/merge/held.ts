import { DraftSchema } from "../../../../core/storage/draft";
import type { DraftState } from "../../../../core/versions/draft";
import type { StrategyVersion } from "../../../../core/versions/version";

type Versions = ReadonlyMap<string, StrategyVersion>;

export class Held {
  constructor(
    private readonly state: DraftState,
    private readonly versions: Versions,
  ) {}

  static from(key: string, versions: readonly StrategyVersion[]): Held {
    const versionIds = versions.map((version) => version.id);
    const schemaVersion = DraftSchema.CURRENT.version();
    const state = { key, schemaVersion, versionIds, forkSource: undefined };
    return new Held(state, new Map(versions.map((version) => [version.id, version])));
  }

  draft(): DraftState {
    return this.state;
  }

  versionIds(): readonly string[] {
    return this.state.versionIds;
  }

  lists(id: string): boolean {
    return this.versionIds().includes(id);
  }

  has(id: string): boolean {
    return this.versions.has(id);
  }

  version(id: string): StrategyVersion | undefined {
    return this.versions.get(id);
  }

  indexWith(other: Held): Versions {
    return new Map([...this.versions, ...other.versions]);
  }

  withDraft(state: DraftState): Held {
    return new Held(state, this.versions);
  }
}
