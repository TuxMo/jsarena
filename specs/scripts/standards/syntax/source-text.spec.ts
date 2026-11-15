import { describe, expect, it } from "vitest";
import { SourceText } from "../../../../scripts/standards/syntax/source-text.ts";

const manyLines = (count: number) => Array.from({ length: count }, () => "let a;").join("\n");
describe("SourceText", () => {
  it("numbers lines from one and starts a line after each line break", () => {
    const text = new SourceText("one\ntwo\n\nfour");
    expect([text.lineOf(0), text.lineOf(3), text.lineOf(4), text.lineOf(8)]).toEqual([1, 1, 2, 3]);
  });
  it("places the offset after the last line break on the last line", () => {
    expect(new SourceText("one\ntwo\n").lineOf(8)).toBe(3);
  });
  it("answers many lookups in a long text without rescanning it", () => {
    const text = new SourceText(manyLines(20000));
    const started = performance.now();
    Array.from({ length: 20000 }, (_, index) => text.lineOf(index * 7));
    expect(performance.now() - started).toBeLessThan(250);
  });
  it("gives back its characters", () => {
    expect(new SourceText("abc").characters()).toBe("abc");
  });
});
