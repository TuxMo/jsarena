import { describe, expect, it } from "vitest";
import { NamespaceBan } from "../../../../../scripts/standards/rules/module/namespace-ban.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new NamespaceBan().check(new SourceFile("src/a.ts", text).parse()).lines();

describe("NamespaceBan", () => {
  it("reports a namespace at its line", () => {
    expect(found("\nexport namespace Util {}")).toEqual([
      expect.stringMatching(/^src\/a\.ts:2 namespace /),
    ]);
  });

  it("accepts an ambient module declaration", () => {
    expect(found('declare module "x" {}')).toEqual([]);
  });
});
