import type { AppearanceIdentity } from "../../../../core/contracts/appearance";
import type { Strategy } from "../../../../core/contracts/strategy";
import { type Draft, DraftSchema } from "../../../../core/storage/draft";
import { AppearanceIdentityShape } from "../../../../core/storage/shapes/strategy";
import type { StrategyVersion } from "../../../../core/versions/version";
export class VersionedDraft {
  readonly #existing: Draft | undefined;
  readonly #versions: readonly StrategyVersion[];
  constructor(existing: Draft | undefined, versions: readonly StrategyVersion[]) {
    this.#existing = existing;
    this.#versions = versions;
  }
  draft(): Draft | undefined {
    const [current, ...earlier] = this.#versions;
    const appearance = this.#appearanceOf(current);
    if (current === undefined || appearance === undefined) {
      return undefined;
    }
    return this.#build(current, earlier, appearance);
  }
  #build(
    current: StrategyVersion,
    earlier: readonly StrategyVersion[],
    appearance: AppearanceIdentity,
  ): Draft {
    const history = earlier.map((version) => this.#strategyOf(version));
    const strategy = this.#strategyOf(current);
    const updatedAt = current.savedAt;
    return {
      schemaVersion: DraftSchema.CURRENT.version(),
      strategy,
      appearance,
      updatedAt,
      history,
    };
  }
  #appearanceOf(version: StrategyVersion | undefined): AppearanceIdentity | undefined {
    const metadata = version?.metadata;
    const carried = new AppearanceIdentityShape().parse(metadata?.appearance);
    return carried.isAccepted() ? carried.value() : this.#existing?.appearance;
  }
  #strategyOf(version: StrategyVersion): Strategy {
    return { language: version.language, source: version.source };
  }
}
