import { DisplayName, DisplayNameLength } from "@src/core/identity/display-name";
import { IdentityProblem } from "@src/core/problems/code";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function rejectionOf(text: string): unknown {
  try {
    DisplayName.of(text);
  } catch (error) {
    return error;
  }
  return undefined;
}
describe("DisplayName.of", () => {
  it.each(["a", "Crab King", "x".repeat(48), "😀".repeat(48)])("accepts %s", (text) => {
    expect(() => DisplayName.of(text)).not.toThrow();
  });
  it("rejects an empty name", () => {
    expect(() => DisplayName.of("")).toThrow(
      expect.objectContaining({ code: IdentityProblem.NAME_EMPTY }),
    );
  });
  it("rejects a name over 48 characters", () => {
    expect(() => DisplayName.of("x".repeat(49))).toThrow(
      expect.objectContaining({ code: IdentityProblem.NAME_TOO_LONG }),
    );
  });
  it("counts characters rather than UTF-16 units", () => {
    expect(() => DisplayName.of("😀".repeat(49))).toThrow(
      expect.objectContaining({ code: IdentityProblem.NAME_TOO_LONG }),
    );
  });
  it.each(["a\nb", "a\u0000", "\u007f"])("rejects control characters in %j", (text) => {
    expect(() => DisplayName.of(text)).toThrow(
      expect.objectContaining({ code: IdentityProblem.NAME_CONTROL }),
    );
  });
  it("rejects a listed word in the normalized form", () => {
    expect(() => DisplayName.of("Super ＡＤＭＩＮ")).toThrow(
      expect.objectContaining({ code: IdentityProblem.NAME_DISALLOWED }),
    );
  });
  it("never names the matched word in the result", () => {
    expect(JSON.stringify(rejectionOf("admin"))).not.toContain("admin");
  });
  it("trims the display value and provides its normalized uniqueness key", () => {
    const name = DisplayName.of("  Lantern ＷＡＲＤＥＮ  ");
    expect([name.value(), name.key()]).toEqual(["Lantern ＷＡＲＤＥＮ", "lantern warden"]);
  });
});
describe("DisplayNameLength.STANDARD", () => {
  it("allows 48 characters, which take at most 192 UTF-8 bytes", () => {
    expect([DisplayNameLength.STANDARD.characters(), DisplayNameLength.STANDARD.bytes()]).toEqual([
      48, 192,
    ]);
  });
});
describe("DisplayName.of properties", () => {
  const clean = fc.constantFrom("q", "x", "z", "7", " ", "😀", "é");
  const visible = fc.constantFrom("q", "x", "z", "7", "😀", "é");
  const control = fc.constantFrom("\u0000", "\n", "\u001f", "\u007f");
  const firstFailure = (text: string) => {
    const count = [...text.trim()].length;
    if (count === 0) {
      return IdentityProblem.NAME_EMPTY;
    }
    return count > 48 ? IdentityProblem.NAME_TOO_LONG : undefined;
  };
  const codeOf = (text: string) => (rejectionOf(text) as { code?: unknown } | undefined)?.code;

  it("accepts a clean name if and only if it has 1 to 48 characters, naming the first failed rule", () => {
    fc.assert(
      fc.property(fc.array(clean, { maxLength: 56 }), (characters) => {
        const text = characters.join("");
        expect(codeOf(text)).toBe(firstFailure(text));
      }),
    );
  });

  it("rejects a short name holding any control character at any position", () => {
    fc.assert(
      fc.property(
        fc.array(clean, { maxLength: 30 }),
        control,
        fc.nat(30),
        (characters, mark, at) => {
          const position = at % (characters.length + 1);
          const name = [
            "q",
            ...characters.slice(0, position),
            mark,
            ...characters.slice(position),
            "q",
          ];
          expect(codeOf(name.join(""))).toBe(IdentityProblem.NAME_CONTROL);
        },
      ),
    );
  });

  it("checks the length before control characters and the word list", () => {
    fc.assert(
      fc.property(
        fc.array(visible, { minLength: 49, maxLength: 56 }),
        control,
        (characters, mark) => {
          expect(codeOf(`${characters.join("")}${mark}`)).toBe(IdentityProblem.NAME_TOO_LONG);
          expect(codeOf(`${"x".repeat(49)}admin`)).toBe(IdentityProblem.NAME_TOO_LONG);
        },
      ),
    );
  });

  it("rejects a listed word after any clean prefix with the disallowed reason", () => {
    fc.assert(
      fc.property(fc.array(clean, { maxLength: 10 }), (characters) => {
        expect(codeOf(`${characters.join("")} ADMIN`)).toBe(IdentityProblem.NAME_DISALLOWED);
      }),
    );
  });
});
