import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const originalArguments = process.argv;
const originalDirectory = process.cwd();
let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "jsarena-standards-entry-"));
  mkdirSync(join(root, "src"));
  vi.resetModules();
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
});

afterEach(() => {
  process.argv = originalArguments;
  process.exitCode = undefined;
  process.chdir(originalDirectory);
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
});

const runWith = async (text: string): Promise<void> => {
  writeFileSync(join(root, "src", "a.ts"), text);
  process.chdir(root);
  process.argv = ["node", "check.ts", "src"];
  await import("../../../scripts/standards/check.ts");
};

describe("check entry", () => {
  it("sets a failing exit code when a violation is found", async () => {
    await runWith("// note");
    expect(process.exitCode).toBe(1);
  });

  it("leaves the exit code at zero for a clean tree", async () => {
    await runWith("export class A { constructor(private readonly b: B) {} run() {} }");
    expect(process.exitCode).toBe(0);
  });
});
