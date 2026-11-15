import { describe, expect, it } from "vitest";
import { OwnerAuthorizationCheck } from "../../../../../scripts/release/checks/owner/authorization.ts";
import { RepositoryTexts } from "../../../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../../../scripts/release/facts/tracked-files.ts";

function outcome(record: string) {
  const texts = new RepositoryTexts(new Map([["docs/release.md", record]]), {});
  return new OwnerAuthorizationCheck().result(new TrackedFiles([], []), texts);
}

describe("OwnerAuthorizationCheck", () => {
  it("passes once the owner authorization is recorded", () => {
    expect(outcome("Owner authorization: 2026-05-01 owner message\n").isPassed()).toBe(true);
  });

  it("stops and reports the missing owner authorization", () => {
    const result = outcome("Commit: 0123abc\n");
    expect([result.name, result.isPassed(), result.detail()]).toEqual([
      "owner-authorization",
      false,
      "docs/release.md needs: Owner authorization",
    ]);
  });
});
