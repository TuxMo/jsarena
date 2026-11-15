import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PackageManifest } from "../../../../scripts/release/facts/package-manifest.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe("PackageManifest", () => {
  it("reads the scripts of the package.json in its directory", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-manifest-"));
    writeFileSync(join(directory, "package.json"), '{"scripts":{"lint":"biome ci"}}');
    expect(new PackageManifest(directory).scripts()).toEqual({ lint: "biome ci" });
  });

  it("fails when there is no package.json", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-manifest-"));
    expect(() => new PackageManifest(directory).scripts()).toThrow(/ENOENT/);
  });
});
