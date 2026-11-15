import { type StrategyVersion, Version } from "./version";

export class DraftVersionLimit {
  private static readonly EARLIER = 10;
  static readonly STANDARD = new DraftVersionLimit(DraftVersionLimit.EARLIER + 1);

  private constructor(private readonly count: number) {}

  limit(): number {
    return this.count;
  }
}

export type VersionIndex = ReadonlyMap<string, StrategyVersion>;

export class DraftVersions {
  readonly #versions: readonly Version[];

  constructor(versions: readonly Version[]) {
    this.#versions = versions;
  }

  static resolve(ids: Iterable<string>, index: VersionIndex): DraftVersions {
    const records = [...new Set(ids)].flatMap((id) => index.get(id) ?? []);
    return new DraftVersions(records.map((record) => new Version(record)));
  }

  newestFirst(): DraftVersions {
    return new DraftVersions([...this.#versions].sort((first, second) => first.compareTo(second)));
  }

  keptIds(): readonly string[] {
    return this.#ids().slice(0, DraftVersionLimit.STANDARD.limit());
  }

  droppedIds(): readonly string[] {
    return this.#ids().slice(DraftVersionLimit.STANDARD.limit());
  }

  #ids(): readonly string[] {
    return this.#versions.map((version) => version.id());
  }
}
