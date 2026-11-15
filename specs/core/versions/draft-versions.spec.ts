import { DraftVersionLimit, DraftVersions } from "@src/core/versions/draft-versions";
import type { StrategyVersion } from "@src/core/versions/version";
import { describe, expect, it } from "vitest";

function version(id: string, savedAt: number): StrategyVersion {
  return { id, language: "javascript", source: id, metadata: {}, contentHash: "aa", savedAt };
}

const INDEX = new Map(
  Array.from({ length: 13 }, (_, index) => [`v${index}`, version(`v${index}`, index)]),
);

describe("DraftVersions", () => {
  it("resolves each identifier once and skips unknown ones", () => {
    const ranked = DraftVersions.resolve(["v1", "v1", "missing"], INDEX).newestFirst();
    expect(ranked.keptIds()).toEqual(["v1"]);
  });

  it("keeps the newest versions and drops the rest", () => {
    const ranked = DraftVersions.resolve([...INDEX.keys()], INDEX).newestFirst();
    expect(ranked.keptIds()).toHaveLength(DraftVersionLimit.STANDARD.limit());
    expect(ranked.droppedIds()).toEqual(["v1", "v0"]);
  });
});
