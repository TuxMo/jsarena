import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { experimental_readRawConfig } from "wrangler";

const ROOT = process.cwd();
const TEST_ONLY_MARKERS = ["__e2e", "e2e_subject", "specs/journeys", "googleDouble"];

function sourcesUnder(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

const readConfig = (name: string) =>
  experimental_readRawConfig({ config: join(ROOT, name) }).rawConfig;

describe("the journey harness", () => {
  it("never appears in production source", () => {
    const leaks = sourcesUnder(join(ROOT, "src")).filter((file) =>
      TEST_ONLY_MARKERS.some((marker) => readFileSync(file, "utf8").includes(marker)),
    );
    expect(leaks).toEqual([]);
  });

  it("is served by its own configuration while production keeps the real entry", () => {
    expect([readConfig("wrangler.journeys.jsonc").main, readConfig("wrangler.jsonc").main]).toEqual(
      ["specs/journeys/harness/worker.ts", "src/server/entry/worker.ts"],
    );
  });

  it("uses a local database placeholder and no production environment", () => {
    const config = readConfig("wrangler.journeys.jsonc");
    expect([config.env, config.d1_databases?.[0]?.database_id]).toEqual([
      undefined,
      "00000000-0000-0000-0000-000000000000",
    ]);
  });
});
