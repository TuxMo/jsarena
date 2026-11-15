import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Allowlist } from "../../../scripts/standards/allowlist/allowlist.ts";
import { StandardsCli } from "../../../scripts/standards/cli.ts";

let root: string;

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
});

const writeTree = (files: Record<string, string>) => {
  root = mkdtempSync(join(tmpdir(), "jsarena-standards-cli-"));
  Object.entries(files).forEach(([path, text]) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  });
};

const cliFor = (files: Record<string, string>): StandardsCli => {
  writeTree(files);
  const location = new URL("../../../scripts/standards/allowlist/allowlist.json", import.meta.url);
  return new StandardsCli(root, Allowlist.fromFile(fileURLToPath(location)));
};

describe("StandardsCli", () => {
  it("prints each violation and returns one", () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    const code = cliFor({ "src/a.ts": "// note" }).run(["src"]);
    expect(code).toBe(1);
    expect(write).toHaveBeenCalledWith(expect.stringMatching(/^src\/a\.ts:1 comment .*\n$/));
  });

  it("prints nothing and returns zero for a clean tree", () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    const code = cliFor({
      "src/a.ts": "export class A { constructor(private readonly b: B) {} run() {} }",
    }).run(["src"]);
    expect(code).toBe(0);
    expect(write).toHaveBeenCalledWith("");
  });

  it("counts the whole folder of a named file against the folder limit", () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    const files = Object.fromEntries(
      Array.from({ length: 11 }, (_, index) => [
        `src/x/f${index}.ts`,
        "export class A { constructor(private readonly b: B) {} run() {} }",
      ]),
    );
    expect(cliFor(files).run(["src/x/f0.ts"])).toBe(1);
    expect(write).toHaveBeenCalledWith("src/x:1 folder-size 11 files; the limit is 10\n");
  });
});
