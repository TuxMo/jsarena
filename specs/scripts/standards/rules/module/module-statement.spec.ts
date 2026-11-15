import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../../../scripts/standards/allowlist/allowlist.ts";
import { ModuleStatement } from "../../../../../scripts/standards/rules/module/module-statement.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const allowlist = Allowlist.fromFile(
  fileURLToPath(
    new URL("../../../../../scripts/standards/allowlist/allowlist.json", import.meta.url),
  ),
);

const found = (text: string, path = "src/a.ts") =>
  new ModuleStatement(allowlist).check(new SourceFile(path, text).parse()).lines();

describe("ModuleStatement", () => {
  it.each([
    ["an IIFE", "(() => {\n  run();\n})();"],
    ["a call", "setTimeout(run);"],
    ["a property assignment", "Thing.run = () => 1;"],
    ["a loop", "for (const a of b) {}"],
    ["a condition", "if (a) {\n}"],
  ])("reports %s at its line", (_name, text) => {
    expect(found(text)).toEqual([expect.stringMatching(/^src\/a\.ts:1 module-statement /)]);
  });

  it("accepts declarations, imports, exports, and types", () => {
    const text =
      'import { a } from "a";\nexport const b = 1;\nclass C {}\nfunction d() {}\nexport type E = 1;\nexport { a };';
    expect(found(text)).toEqual([]);
  });

  it("accepts a statement in an allowlisted entry point", () => {
    expect(found("run();", "src/main.tsx")).toEqual([]);
  });
});
