import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Allowlist } from "../../../scripts/standards/allowlist/allowlist.ts";
import { Checker } from "../../../scripts/standards/checker.ts";
import { Folders } from "../../../scripts/standards/rules/folder/folders.ts";
import { SourceFile } from "../../../scripts/standards/syntax/source-file.ts";

const allowlist = Allowlist.fromFile(
  fileURLToPath(new URL("../../../scripts/standards/allowlist/allowlist.json", import.meta.url)),
);

const checker = Checker.standard(allowlist);

describe("Checker", () => {
  it("reports file violations and folder violations together", () => {
    const sources = [new SourceFile("src/y/bad.ts", "// note"), new SourceFile("src/x/a.ts", "")];
    const folders = new Folders(new Map([["src/x", { lead: "src/x/a.ts", size: 11 }]]));
    expect(checker.check(sources, folders).lines()).toEqual([
      expect.stringMatching(/^src\/x:1 folder-size /),
      expect.stringMatching(/^src\/y\/bad\.ts:1 comment /),
    ]);
  });

  it("reports nothing for compliant sources", () => {
    const text =
      "export class A {\n  constructor(private readonly b: B) {}\n  run() {\n    return 1;\n  }\n}";
    const sources = [new SourceFile("src/a.ts", text)];
    expect(checker.check(sources, new Folders(new Map())).isEmpty()).toBe(true);
  });
});
