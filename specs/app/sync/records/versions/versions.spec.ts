import { DraftSnapshot } from "@src/app/sync/records/versions/draft-snapshot";
import { VersionHash } from "@src/app/sync/records/versions/version-hash";
import { VersionedDraft } from "@src/app/sync/records/versions/versioned-draft";
import { type Draft, DraftSchema, LocalDraft } from "@src/core/storage/draft";
import type { StrategyVersion } from "@src/core/versions/version";
import { describe, expect, it } from "vitest";

const APPEARANCE = {
  seed: 7,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const HEX = /^[0-9a-f]{64}$/;

function draftOf(source: string, history: readonly string[], updatedAt: number): Draft {
  const strategy = (text: string) => ({ language: "javascript", source: text });
  return {
    ...LocalDraft.fresh(strategy(source), APPEARANCE, updatedAt).record(),
    history: history.map(strategy),
  };
}

describe("content hashes", () => {
  it("gives the same hash to the same content", async () => {
    const hashes = await Promise.all([
      VersionHash.SHA256.contentHash("javascript", "a", {}),
      VersionHash.SHA256.contentHash("javascript", "a", {}),
    ]);
    expect(new Set(hashes).size).toBe(1);
  });

  it("gives different hashes to different source, language, or metadata", async () => {
    const hashes = await Promise.all([
      VersionHash.SHA256.contentHash("javascript", "a", {}),
      VersionHash.SHA256.contentHash("javascript", "b", {}),
      VersionHash.SHA256.contentHash("python", "a", {}),
      VersionHash.SHA256.contentHash("javascript", "a", { appearance: APPEARANCE }),
    ]);
    expect(new Set(hashes).size).toBe(4);
  });

  it("writes hashes as 64 lowercase hex digits", async () => {
    expect(await VersionHash.SHA256.contentHash("javascript", "a", {})).toMatch(HEX);
  });

  it("names a version by its content and its saved time", async () => {
    const hash = await VersionHash.SHA256.contentHash("javascript", "a", {});
    const ids = await Promise.all([
      VersionHash.SHA256.versionId(hash, 1),
      VersionHash.SHA256.versionId(hash, 1),
      VersionHash.SHA256.versionId(hash, 2),
    ]);
    expect([ids[0] === ids[1], ids[0] === ids[2], ids[0]]).toEqual([
      true,
      false,
      expect.stringMatching(HEX),
    ]);
  });
});

describe("DraftSnapshot", () => {
  it("turns the current strategy and each earlier one into a version", async () => {
    const versions = await new DraftSnapshot(
      draftOf("now", ["before", "older"], 100),
      [],
    ).versions();
    expect(versions.map((version) => [version.source, version.savedAt])).toEqual([
      ["now", 100],
      ["before", 99],
      ["older", 98],
    ]);
  });

  it("carries the appearance in the metadata of every version", async () => {
    const versions = await new DraftSnapshot(draftOf("now", ["before"], 100), []).versions();
    expect(versions.map((version) => version.metadata)).toEqual([
      { appearance: APPEARANCE },
      { appearance: APPEARANCE },
    ]);
  });

  it("keeps the saved time of an earlier strategy it already knows", async () => {
    const [known] = await new DraftSnapshot(draftOf("before", [], 40), []).versions();
    const versions = await new DraftSnapshot(draftOf("now", ["before"], 100), [
      known as StrategyVersion,
    ]).versions();
    expect(versions[1]).toBe(known);
  });

  it("lists a strategy once however often it repeats", async () => {
    const versions = await new DraftSnapshot(draftOf("same", ["same"], 100), []).versions();
    expect(versions).toHaveLength(1);
  });

  it("gives the current strategy the draft's own saved time even when older content is known", async () => {
    const [known] = await new DraftSnapshot(draftOf("now", [], 40), []).versions();
    const [current] = await new DraftSnapshot(draftOf("now", [], 100), [
      known as StrategyVersion,
    ]).versions();
    expect(current?.savedAt).toBe(100);
  });
});

describe("VersionedDraft", () => {
  it("builds a local draft with the newest version as the strategy", async () => {
    const versions = await new DraftSnapshot(draftOf("now", ["before"], 100), []).versions();
    expect(new VersionedDraft(undefined, versions).draft()).toEqual(
      draftOf("now", ["before"], 100),
    );
  });

  it("keeps the local appearance when a version carries none", async () => {
    const [current] = await new DraftSnapshot(draftOf("now", [], 100), []).versions();
    const bare = { ...(current as StrategyVersion), metadata: {} };
    const local = {
      ...draftOf("old", [], 5),
      appearance: {
        seed: 9,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
    };
    expect(new VersionedDraft(local, [bare]).draft()?.appearance).toEqual(local.appearance);
  });

  it("builds nothing from a version with no usable appearance and no local draft", async () => {
    const [current] = await new DraftSnapshot(draftOf("now", [], 100), []).versions();
    const bare = { ...(current as StrategyVersion), metadata: {} };
    expect(new VersionedDraft(undefined, [bare]).draft()).toBeUndefined();
  });

  it("builds nothing from no versions", () => {
    expect(new VersionedDraft(undefined, []).draft()).toBeUndefined();
  });

  it("uses the current schema version", async () => {
    const versions = await new DraftSnapshot(draftOf("now", [], 100), []).versions();
    expect(new VersionedDraft(undefined, versions).draft()?.schemaVersion).toBe(
      DraftSchema.CURRENT.version(),
    );
  });
});
