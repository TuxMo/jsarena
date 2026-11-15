import { LanguageSet } from "@src/app/sync/progress/language-set";
import { ProgressPayload } from "@src/app/sync/progress/progress-payload";
import { ProgressSchema } from "@src/core/versions/progress-entry";
import { describe, expect, it } from "vitest";

const KEY = "progress:wandering-skeleton@1";

describe("ProgressPayload body", () => {
  it("lists the languages in order with the stamp it was given", async () => {
    const body = await new ProgressPayload().body(
      KEY,
      new LanguageSet(["python", "javascript"]),
      42,
    );
    expect([body.schemaVersion, body.payload, body.savedAt]).toEqual([
      ProgressSchema.CURRENT.version(),
      { languages: ["javascript", "python"] },
      42,
    ]);
  });
  it("hashes the same lesson and languages to the same value in any order", async () => {
    const first = await new ProgressPayload().body(KEY, new LanguageSet(["a", "b"]), 1);
    const second = await new ProgressPayload().body(KEY, new LanguageSet(["b", "a"]), 2);
    expect(first.contentHash).toBe(second.contentHash);
  });
  it("hashes different languages to different values", async () => {
    const first = await new ProgressPayload().body(KEY, new LanguageSet(["a"]), 1);
    const second = await new ProgressPayload().body(KEY, new LanguageSet(["b"]), 1);
    expect(first.contentHash).toMatch(/^[0-9a-f]{64}$/);
    expect(first.contentHash).not.toBe(second.contentHash);
  });
});

describe("ProgressPayload languagesIn", () => {
  it("reads the languages of a stored entry", () => {
    expect(new ProgressPayload().languagesIn({ languages: ["javascript"] })?.sorted()).toEqual([
      "javascript",
    ]);
  });
  it.each([
    ["no languages field", {}],
    ["an extra field", { languages: [], more: 1 }],
    ["a language that is not a name", { languages: ["Not A Name"] }],
    ["a language that is not text", { languages: [7] }],
    ["too many languages", { languages: Array.from({ length: 17 }, (_, i) => `lang${i}`) }],
  ])("ignores an entry with %s", (_name, payload) => {
    expect(new ProgressPayload().languagesIn(payload)).toBeUndefined();
  });
});
