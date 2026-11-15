import type { Strategy } from "../../../../core/contracts/strategy";
import type { Draft } from "../../../../core/storage/draft";
import type { StrategyVersion } from "../../../../core/versions/version";
import { VersionHash } from "./version-hash";
export class DraftSnapshot {
  readonly #draft: Draft;
  readonly #known: readonly StrategyVersion[];
  constructor(draft: Draft, known: readonly StrategyVersion[]) {
    this.#draft = draft;
    this.#known = known;
  }
  async versions(): Promise<readonly StrategyVersion[]> {
    const strategies = [this.#draft.strategy, ...this.#draft.history];
    const built = strategies.map((strategy, index) => this.#versionAt(strategy, index));
    return this.#distinct(await Promise.all(built));
  }
  async #versionAt(strategy: Strategy, index: number): Promise<StrategyVersion> {
    const created = await this.#create(strategy, this.#draft.updatedAt - index);
    return this.#remembered(created, index) ?? created;
  }
  async #create(strategy: Strategy, savedAt: number): Promise<StrategyVersion> {
    const metadata = { appearance: this.#draft.appearance };
    const contentHash = await VersionHash.SHA256.contentHash(
      strategy.language,
      strategy.source,
      metadata,
    );
    const id = await VersionHash.SHA256.versionId(contentHash, savedAt);
    return { id, ...strategy, metadata, contentHash, savedAt };
  }
  #remembered(created: StrategyVersion, index: number): StrategyVersion | undefined {
    const sameTime = (version: StrategyVersion) => index > 0 || version.savedAt === created.savedAt;
    return this.#known.find(
      (known) => known.contentHash === created.contentHash && sameTime(known),
    );
  }
  #distinct(versions: readonly StrategyVersion[]): readonly StrategyVersion[] {
    const entries = versions.map((version) => [version.contentHash, version] as const);
    const firsts = new Map(entries.reverse());
    return versions.filter((version) => firsts.get(version.contentHash) === version);
  }
}
