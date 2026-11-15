import { describe, expect, it } from "vitest";
import { ReleaseRecordCheck } from "../../../../scripts/release/checks/release-record.ts";
import { RepositoryTexts } from "../../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../../scripts/release/facts/tracked-files.ts";

function outcome(record: string) {
  const contents = new Map([["docs/release.md", record]]);
  const tracked = new TrackedFiles([], []);
  const texts = new RepositoryTexts(contents, {});
  return new ReleaseRecordCheck().result(tracked, texts);
}
describe("ReleaseRecordCheck", () => {
  it("passes once the commit, engine version, and deployment are recorded", () => {
    const result = outcome(
      "Commit: 0123abc\nEngine version: 1\nDeployment: jsarena-production@42\n",
    );
    expect(result.isPassed()).toBe(true);
  });
  it("fails until the commit, engine version, and deployment are recorded", () => {
    const result = outcome("Commit: 0123abc\n");
    expect([result.name, result.isPassed(), result.detail()]).toEqual([
      "release-record",
      false,
      "docs/release.md needs: Engine version, Deployment",
    ]);
  });
});
