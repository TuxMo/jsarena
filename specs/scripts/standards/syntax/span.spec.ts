import { describe, expect, it } from "vitest";
import { Span } from "../../../../scripts/standards/syntax/span.ts";

describe("Span", () => {
  it("contains a span that starts after it and ends inside it", () => {
    expect(new Span(0, 10).contains(new Span(2, 10))).toBe(true);
  });

  it("does not contain itself", () => {
    expect(new Span(0, 10).contains(new Span(0, 10))).toBe(false);
  });

  it("does not contain a span that ends after it", () => {
    expect(new Span(0, 10).contains(new Span(2, 11))).toBe(false);
  });
});

describe("Span enclosing", () => {
  it("encloses a span that starts with it but ends earlier", () => {
    expect(new Span(0, 10).encloses(new Span(0, 4))).toBe(true);
  });

  it("does not enclose itself or a span that ends after it", () => {
    expect(new Span(0, 10).encloses(new Span(0, 10))).toBe(false);
    expect(new Span(0, 10).encloses(new Span(2, 11))).toBe(false);
  });

  it("equals a span with the same offsets only", () => {
    expect(new Span(1, 2).equals(new Span(1, 2))).toBe(true);
    expect(new Span(1, 2).equals(new Span(1, 3))).toBe(false);
  });
});
