import { describe, expect, it } from "vitest";
import { HookProof } from "../../../../../scripts/standards/allowlist/proof/hook-proof.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const holds = (text: string) => {
  const parsed = new SourceFile("a.ts", text).parse();
  return parsed.functions().map((node) => new HookProof().holds(node));
};

describe("HookProof", () => {
  it("holds for a function that calls a hook", () => {
    expect(holds("const a = () => useState(1);")).toEqual([true]);
  });

  it("does not hold for a function that calls no hook", () => {
    expect(holds("const a = () => run(1);")).toEqual([false]);
  });
});
