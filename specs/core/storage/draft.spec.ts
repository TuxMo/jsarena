import {
  editDraft,
  newDraft,
  readDraft,
  replaceSource,
  replaceStrategy,
  restorePrevious,
  withAppearance,
} from "@src/core/storage/draft";
import { describe, expect, it } from "vitest";

const appearance = { seed: 4, generatorVersion: 1 };
const draft = newDraft({ language: "javascript", source: "first" }, appearance, 100);
function js(source: string) {
  return { language: "javascript", source };
}

describe("newDraft", () => {
  it("starts a versioned, language-tagged draft with no history", () => {
    expect(draft).toEqual({
      schemaVersion: 2,
      strategy: { language: "javascript", source: "first" },
      appearance,
      updatedAt: 100,
      history: [],
    });
  });
});

describe("editDraft", () => {
  it("changes the source and time without touching language, appearance, or history", () => {
    expect(editDraft(draft, "second", 200)).toEqual({
      ...draft,
      strategy: { language: "javascript", source: "second" },
      updatedAt: 200,
    });
  });
});

describe("replaceSource", () => {
  it("keeps the replaced strategy in history, newest first", () => {
    const replaced = replaceSource(replaceSource(draft, "second", 200), "third", 300);
    expect([replaced.strategy.source, replaced.history]).toEqual([
      "third",
      [js("second"), js("first")],
    ]);
  });

  it("keeps at most ten earlier versions", () => {
    const replaced = Array.from({ length: 12 }, (_, index) => `v${index}`).reduce(
      (current, source, index) => replaceSource(current, source, index),
      draft,
    );
    expect([replaced.history.length, replaced.history.at(-1)]).toEqual([10, js("v1")]);
  });

  it("does not record history when the source is unchanged", () => {
    expect(replaceSource(draft, "first", 200).history).toEqual([]);
  });

  it("keeps the draft's language", () => {
    const python = newDraft({ language: "python", source: "a" }, appearance, 1);
    expect(replaceSource(python, "b", 2).strategy.language).toBe("python");
  });
});

describe("replaceStrategy", () => {
  it("switches language and keeps the earlier strategy in history", () => {
    const replaced = replaceStrategy(
      draft,
      { language: "python", source: "def decide(state): ..." },
      200,
    );
    expect([replaced.strategy, replaced.history, replaced.updatedAt]).toEqual([
      { language: "python", source: "def decide(state): ..." },
      [js("first")],
      200,
    ]);
  });

  it("records the same source in another language as a change", () => {
    expect(replaceStrategy(draft, { language: "python", source: "first" }, 200).history).toEqual([
      js("first"),
    ]);
  });

  it("does not record history when the strategy is unchanged", () => {
    expect(replaceStrategy(draft, js("first"), 200)).toBe(draft);
  });
});

describe("restorePrevious", () => {
  it("brings back the most recent earlier strategy and removes it from history", () => {
    const restored = restorePrevious(
      replaceSource(replaceSource(draft, "second", 200), "third", 300),
      400,
    );
    expect([restored.strategy, restored.history, restored.updatedAt]).toEqual([
      js("second"),
      [js("first")],
      400,
    ]);
  });

  it("restores an earlier language after a switch", () => {
    const restored = restorePrevious(
      replaceStrategy(draft, { language: "python", source: "x" }, 200),
      300,
    );
    expect(restored.strategy).toEqual(js("first"));
  });

  it("leaves a draft without history unchanged", () => {
    expect(restorePrevious(draft, 400)).toBe(draft);
  });
});

describe("withAppearance", () => {
  it("changes only the appearance and time", () => {
    expect(withAppearance(draft, { seed: 99, generatorVersion: 1 }, 500)).toEqual({
      ...draft,
      appearance: { seed: 99, generatorVersion: 1 },
      updatedAt: 500,
    });
  });
});

describe("readDraft", () => {
  it("accepts a stored draft", () => {
    expect(readDraft(structuredClone(draft))).toEqual(draft);
  });

  it("accepts a stored draft with history", () => {
    const edited = replaceSource(draft, "second", 200);
    expect(readDraft(structuredClone(edited))).toEqual(edited);
  });

  it.each([
    ["nothing stored", undefined],
    ["an older schema", { ...draft, schemaVersion: 0 }],
    [
      "a draft from before strategies named their language",
      { schemaVersion: 1, source: "x", appearance, updatedAt: 1, history: [] },
    ],
    ["the current shape under the earlier version", { ...draft, schemaVersion: 1 }],
    ["a draft without a language", { ...draft, strategy: { source: "x" } }],
    [
      "a malformed language name",
      { ...draft, strategy: { language: "Java Script!", source: "x" } },
    ],
    [
      "oversized source",
      { ...draft, strategy: { language: "javascript", source: "x".repeat(40_000) } },
    ],
    ["a damaged appearance", { ...draft, appearance: { seed: "x" } }],
    ["a non-numeric time", { ...draft, updatedAt: "yesterday" }],
    ["history that is not a list of strategies", { ...draft, history: ["first"] }],
    ["history with a malformed strategy", { ...draft, history: [{ language: "javascript" }] }],
    [
      "history longer than ten entries",
      { ...draft, history: Array.from({ length: 11 }, () => js("x")) },
    ],
  ])("ignores %s", (_description, value) => {
    void _description;
    expect(readDraft(value)).toBeUndefined();
  });
});
