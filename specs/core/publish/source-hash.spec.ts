import { Digest } from "@src/core/publish/digest";
import { SourceHash } from "@src/core/publish/source-hash";
import { SourceText } from "@src/core/publish/source-text";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const echo = { hex: async (text: string): Promise<string> => text };

describe("SourceHash.of", () => {
  it("digests the language tag, a NUL separator and the normalized source", async () => {
    const hash = await SourceHash.of("javascript", "a \r\nb", echo);
    expect(hash.value()).toBe("javascript\u0000a\nb");
  });

  it("returns what the digest returns", async () => {
    const hash = await SourceHash.of("javascript", "a", { hex: async () => "abc123" });
    expect(hash.value()).toBe("abc123");
  });

  it("hashes sources that differ only in line endings or trailing whitespace equally", async () => {
    const first = await SourceHash.of("javascript", "a  \r\nb", echo);
    const second = await SourceHash.of("javascript", "a\nb", echo);
    expect(first.value()).toBe(second.value());
  });

  it("hashes the same source differently per language", async () => {
    const first = await SourceHash.of("javascript", "a", echo);
    const second = await SourceHash.of("python", "a", echo);
    expect(first.value()).not.toBe(second.value());
  });
});

describe("SourceHash.equals", () => {
  it("is false for a missing hash", () => {
    expect(new SourceHash("h1").equals(undefined)).toBe(false);
  });
});

const languages = fc.stringMatching(/^[a-z]{1,10}$/);
const hashOf = async (language: string, source: string) =>
  (await SourceHash.of(language, source, Digest.SHA256)).value();
describe("SourceHash.of properties", () => {
  it("hashes equal exactly when the language and the normalized source are equal", async () => {
    await fc.assert(
      fc.asyncProperty(languages, fc.string(), languages, fc.string(), async (la, sa, lb, sb) => {
        const sameInputs =
          la === lb && new SourceText(sa).normalized() === new SourceText(sb).normalized();
        expect((await hashOf(la, sa)) === (await hashOf(lb, sb))).toBe(sameInputs);
      }),
    );
  });
  it("hashes every line ending and trailing blank variant of a source equally", async () => {
    await fc.assert(
      fc.asyncProperty(
        languages,
        fc.array(fc.stringMatching(/^[a-z]{0,6}$/), { maxLength: 5 }),
        async (language, parts) => {
          const unix = parts.join("\n");
          const windows = parts.map((line) => `${line} \t`).join("\r\n");
          expect(await hashOf(language, windows)).toBe(await hashOf(language, unix));
        },
      ),
    );
  });
});
