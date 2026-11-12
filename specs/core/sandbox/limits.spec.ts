import { byteLength, DEFAULT_LIMITS, shortenDetail } from "@src/core/sandbox/limits";
import { describe, expect, it } from "vitest";

describe("byteLength", () => {
  it("counts one byte per ASCII character", () => {
    expect(byteLength("decide")).toBe(6);
  });

  it("counts multi-byte characters by their UTF-8 encoding", () => {
    expect(byteLength("é👻")).toBe(6);
  });

  it("is zero for empty text", () => {
    expect(byteLength("")).toBe(0);
  });
});

describe("shortenDetail", () => {
  const limits = { ...DEFAULT_LIMITS, diagnosticCharacters: 5 };
  it("keeps a detail that fits", () => {
    expect(shortenDetail("abcde", limits)).toBe("abcde");
  });
  it("cuts a long detail to the limit and marks the cut", () => {
    expect(shortenDetail("abcdefgh", limits)).toBe("abcd…");
  });
});
