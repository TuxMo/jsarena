import { describe, expect, it } from "vitest";
import { RenderingProof } from "../../../../../scripts/standards/allowlist/proof/rendering-proof.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const holds = (text: string) => {
  const parsed = new SourceFile("a.tsx", text).parse();
  return parsed.functions().map((node) => new RenderingProof().holds(node));
};

describe("RenderingProof", () => {
  it("holds for a function that renders an element or a fragment", () => {
    expect(holds("const a = () => <div />;\nconst b = () => <></>;")).toEqual([true, true]);
  });

  it("holds for a function that returns an element in a block or a branch", () => {
    const text = "const a = (x) => {\n  return x ? <b /> : null;\n};";
    expect(holds(text)).toEqual([true]);
  });
  it("does not hold for a function that builds an element but returns something else", () => {
    const text = "function Helper(x) {\n  const e = <div />;\n  return x + 1;\n}";
    expect(holds(text)).toEqual([false]);
  });
  it("does not hold for a function whose nested function returns the element", () => {
    const text = "function Helper() {\n  return () => <div />;\n}";
    expect(holds(text)[0]).toBe(false);
  });
  it("does not hold for a function that renders nothing", () => {
    expect(holds("const a = () => 1;")).toEqual([false]);
  });
});
