import { describe, expect, it } from "vitest";
import { ProductionDatabaseCheck } from "../../../../../scripts/release/checks/owner/production-database.ts";
import { RepositoryTexts } from "../../../../../scripts/release/facts/texts.ts";
import { TrackedFiles } from "../../../../../scripts/release/facts/tracked-files.ts";

const PLACEHOLDER = "00000000-0000-0000-0000-000000000000";

function outcome(configuration: string) {
  const texts = new RepositoryTexts(new Map([["wrangler.jsonc", configuration]]), {});
  return new ProductionDatabaseCheck().result(new TrackedFiles([], []), texts);
}

describe("ProductionDatabaseCheck", () => {
  it("passes when the production database identifier was supplied by the owner", () => {
    const configuration = `{"database_id": "${PLACEHOLDER}", "env": {"production": {"database_id": "5a1f0c2e-1111-4222-8333-444455556666"}}}`;
    expect(outcome(configuration).isPassed()).toBe(true);
  });

  it("stops and reports a production database identifier still holding the placeholder", () => {
    const result = outcome(`{"env": {"production": {"database_id": "${PLACEHOLDER}"}}}`);
    expect([result.name, result.isPassed(), result.detail()]).toEqual([
      "production-database",
      false,
      "wrangler.jsonc needs: production database_id",
    ]);
  });
});
