import { SourceText } from "@src/core/publish/source-text";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("SourceText.normalized", () => {
  it("converts CRLF to LF", () => {
    expect(new SourceText("a\r\nb\r\n").normalized()).toBe("a\nb\n");
  });

  it("converts a lone CR to LF", () => {
    expect(new SourceText("a\rb").normalized()).toBe("a\nb");
  });

  it("removes trailing spaces and tabs from every line", () => {
    expect(new SourceText("a \t\nb\t \nc  ").normalized()).toBe("a\nb\nc");
  });

  it("keeps leading and inner whitespace", () => {
    expect(new SourceText("  a \t b").normalized()).toBe("  a \t b");
  });

  it("keeps blank lines and the final newline", () => {
    expect(new SourceText("a\n\n\nb\n").normalized()).toBe("a\n\n\nb\n");
  });

  it("leaves other line separators and trailing whitespace before them alone", () => {
    expect(new SourceText("a \u2028b").normalized()).toBe("a \u2028b");
  });

  it("is idempotent", () => {
    const once = new SourceText("a \r\n\tb\r  ").normalized();
    expect(new SourceText(once).normalized()).toBe(once);
  });
});
const lineEndings = fc.constantFrom("\n", "\r\n", "\r");
const blanks = fc.stringMatching(/^[ \t]{0,4}$/);
const lines = fc.array(fc.stringMatching(/^[a-z ]{0,6}[a-z]$|^$/), { maxLength: 6 });
describe("SourceText.normalized properties", () => {
  it("is idempotent for any text", () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const once = new SourceText(text).normalized();
        expect(new SourceText(once).normalized()).toBe(once);
      }),
    );
  });
  it("leaves no carriage return and no blank before a line end", () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const normalized = new SourceText(text).normalized();
        expect(normalized).not.toContain("\r");
        expect(normalized).not.toMatch(/[ \t](\n|$)/);
      }),
    );
  });
  it("changes nothing in text that has no carriage return and no trailing blank", () => {
    fc.assert(
      fc.property(lines, (parts) => {
        const clean = parts.join("\n");
        expect(new SourceText(clean).normalized()).toBe(clean);
      }),
    );
  });
  it("normalizes sources that differ only in line ending style or trailing blanks equally", () => {
    fc.assert(
      fc.property(lines, lineEndings, lineEndings, blanks, blanks, (parts, first, second, a, b) => {
        const styled = (ending: string, blank: string) =>
          parts.map((line) => line + blank).join(ending);
        expect(new SourceText(styled(first, a)).normalized()).toBe(
          new SourceText(styled(second, b)).normalized(),
        );
      }),
    );
  });
});
