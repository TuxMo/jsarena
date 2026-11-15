import { Held } from "@src/app/sync/records/merge/held";
import { Reconciliation } from "@src/app/sync/records/merge/reconciliation";
import type { StrategyVersion } from "@src/core/versions/version";
import { describe, expect, it } from "vitest";

const KEY = "battle:one";

function version(id: string, savedAt: number): StrategyVersion {
  return { id, language: "javascript", source: id, metadata: {}, contentHash: id, savedAt };
}

function held(versions: readonly StrategyVersion[]): Held {
  return Held.from(KEY, versions);
}
const older = version("a", 1);
const newer = version("b", 2);

describe("Reconciliation", () => {
  it("merges both sides into one newest-first draft", () => {
    const merged = new Reconciliation(held([older]), held([newer])).merged();
    expect(merged.versionIds).toEqual(["b", "a"]);
  });

  it("asks for nothing when both sides already agree", () => {
    const same = new Reconciliation(held([newer, older]), held([older, newer]));
    expect([same.changesLocal(), same.uploads()]).toEqual([false, []]);
  });

  it("writes locally when the remote side holds a newer version", () => {
    expect(new Reconciliation(held([older]), held([newer])).changesLocal()).toBe(true);
  });

  it("uploads only the versions the remote draft lacks", () => {
    const uploads = new Reconciliation(held([newer, older]), held([older])).uploads();
    expect(uploads).toEqual([newer]);
  });

  it("uploads every local version to an empty remote side", () => {
    const uploads = new Reconciliation(held([newer, older]), held([])).uploads();
    expect(uploads).toEqual([newer, older]);
  });

  it("keeps the newest eleven after the union", () => {
    const many = Array.from({ length: 8 }, (_, index) => version(`v${index}`, index));
    const others = Array.from({ length: 8 }, (_, index) => version(`w${index}`, 100 + index));
    const merged = new Reconciliation(held(many), held(others)).merged();
    expect(merged.versionIds).toHaveLength(11);
  });

  it("ignores remote identifiers whose version could not be read", () => {
    const unreadable = { ...held([older]).draft(), versionIds: ["a", "broken"] };
    const remote = new Held(unreadable, new Map([["a", older]]));
    const reconciliation = new Reconciliation(held([older]), remote);
    expect([reconciliation.merged().versionIds, reconciliation.uploads()]).toEqual([["a"], []]);
  });

  it("hands back the merged versions newest first", () => {
    const merged = new Reconciliation(held([older]), held([newer])).mergedVersions();
    expect(merged).toEqual([newer, older]);
  });

  it("describes versions as a held draft", () => {
    expect(Held.from(KEY, [newer, older]).versionIds()).toEqual(["b", "a"]);
  });

  it("prefers the remote copy when both sides hold one version", () => {
    const remoteCopy = { ...older, savedAt: 50 };
    const reconciliation = new Reconciliation(held([older, version("c", 10)]), held([remoteCopy]));
    expect(reconciliation.merged().versionIds).toEqual(["a", "c"]);
  });
});
