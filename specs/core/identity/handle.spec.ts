import { Handle, HandleLength } from "@src/core/identity/handle";
import { IdentityProblem } from "@src/core/problems/code";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function rejectionOf(text: string): unknown {
  try {
    Handle.claim(text);
  } catch (error) {
    return error;
  }
  return undefined;
}
describe("Handle.claim", () => {
  it.each(["abc", "bot_1", "a".repeat(20), "Bot_One"])("accepts %s", (text) => {
    expect(() => Handle.claim(text)).not.toThrow();
  });
  it.each(["ab", "a".repeat(21), "", "has space", "dash-ed", "émile", "x.y"])(
    "rejects %j with the format code",
    (text) => {
      expect(() => Handle.claim(text)).toThrow(
        expect.objectContaining({ code: IdentityProblem.HANDLE_FORMAT }),
      );
    },
  );
  it("rejects a listed word with the disallowed code", () => {
    expect(() => Handle.claim("ADMIN")).toThrow(
      expect.objectContaining({ code: IdentityProblem.HANDLE_DISALLOWED }),
    );
  });
  it("reports the format before the word list", () => {
    expect(() => Handle.claim("a")).toThrow(
      expect.objectContaining({ code: IdentityProblem.HANDLE_FORMAT }),
    );
  });
  it("never names the matched word in the result", () => {
    expect(JSON.stringify(rejectionOf("admin"))).not.toContain("admin");
  });
});
describe("HandleLength.STANDARD", () => {
  it("allows 3 to 20 characters", () => {
    expect([HandleLength.STANDARD.minimum(), HandleLength.STANDARD.maximum()]).toEqual([3, 20]);
  });
});
describe("Handle.key", () => {
  it("is the normalized handle", () => {
    expect(Handle.claim("Bot_One").key()).toBe("bot_one");
  });
});

describe("Handle.claim properties", () => {
  const plainCharacters = fc.constantFrom(..."qxz0123456789_");
  const plainText = fc
    .array(plainCharacters, { maxLength: 30 })
    .map((characters) => characters.join(""));
  const reserved = fc.constantFrom("admin", "moderator", "root", "jsarena", "null", "fuck");
  const mixedCase = (word: string) =>
    fc
      .array(fc.boolean(), { minLength: word.length, maxLength: word.length })
      .map((flags) =>
        [...word].map((letter, index) => (flags[index] ? letter.toUpperCase() : letter)).join(""),
      );

  it("accepts an unreserved handle if and only if it is 3 to 20 characters of a-z, 0-9, and _", () => {
    fc.assert(
      fc.property(plainText, (text) => {
        const accepted = text.length >= 3 && text.length <= 20;
        expect(rejectionOf(text) === undefined).toBe(accepted);
      }),
    );
  });

  it("gives two spellings that differ only in letter case the same key", () => {
    const pair = fc.string({
      unit: fc.constantFrom(..."abcdefxyz09_"),
      minLength: 3,
      maxLength: 20,
    });
    fc.assert(
      fc.property(pair, (text) => {
        expect(Handle.claim(text.toUpperCase()).key()).toBe(Handle.claim(text).key());
      }),
    );
  });

  it("rejects a listed word in any letter case with exactly one reason that omits the word", () => {
    const word = reserved.chain((listed) => fc.tuple(fc.constant(listed), mixedCase(listed)));
    fc.assert(
      fc.property(word, ([listed, spelling]) => {
        const error = rejectionOf(spelling) as { code: unknown; message: string };
        expect(error.code).toBe(IdentityProblem.HANDLE_DISALLOWED);
        expect(JSON.stringify(error) + error.message).not.toContain(listed);
      }),
    );
  });

  it("rejects every handle containing a character outside a-z, 0-9, and _ as a format failure", () => {
    const outside = fc.constantFrom(" ", "-", ".", "é", "!", "/");
    fc.assert(
      fc.property(plainText, outside, (text, character) => {
        const error = rejectionOf(`${text}${character}qxz`) as { code: unknown };
        expect(error.code).toBe(IdentityProblem.HANDLE_FORMAT);
      }),
    );
  });
});
