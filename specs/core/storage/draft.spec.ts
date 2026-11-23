import { DraftSchema, LocalDraft } from "@src/core/storage/draft";
import { LocalDraftShape } from "@src/core/storage/shapes/draft";
import { describe, expect, it } from "vitest";

const appearance = {
  seed: 4,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const draft = LocalDraft.fresh({ language: "javascript", source: "first" }, appearance, 100);
function js(source: string) {
  return { language: "javascript", source };
}
function readDraft(value: unknown) {
  const result = new LocalDraftShape().parse(value);
  return result.isAccepted() ? result.value() : undefined;
}
describe("LocalDraft.fresh", () => {
  it("starts a versioned, language-tagged draft with no history", () => {
    expect(draft.record()).toEqual({
      schemaVersion: 2,
      strategy: { language: "javascript", source: "first" },
      appearance,
      updatedAt: 100,
      history: [],
    });
  });
  it("stamps the current schema version", () => {
    expect(DraftSchema.CURRENT.version()).toBe(2);
  });
});
describe("edited", () => {
  it("changes the source and time without touching language, appearance, or history", () => {
    expect(draft.edited("second", 200).record()).toEqual({
      ...draft.record(),
      strategy: { language: "javascript", source: "second" },
      updatedAt: 200,
    });
  });
});
describe("withSource", () => {
  it("keeps the replaced strategy in history, newest first", () => {
    const replaced = draft.withSource("second", 200).withSource("third", 300).record();
    expect([replaced.strategy.source, replaced.history]).toEqual([
      "third",
      [js("second"), js("first")],
    ]);
  });
  it("keeps at most ten earlier versions", () => {
    const replaced = Array.from({ length: 12 }, (_, index) => `v${index}`)
      .reduce((current, source, index) => current.withSource(source, index), draft)
      .record();
    expect([replaced.history.length, replaced.history.at(-1)]).toEqual([10, js("v1")]);
  });
  it("does not record history when the source is unchanged", () => {
    expect(draft.withSource("first", 200).record().history).toEqual([]);
  });
  it("keeps the draft's language", () => {
    const python = LocalDraft.fresh({ language: "python", source: "a" }, appearance, 1);
    expect(python.withSource("b", 2).record().strategy.language).toBe("python");
  });
});
describe("withStrategy", () => {
  it("switches language and keeps the earlier strategy in history", () => {
    const replaced = draft
      .withStrategy({ language: "python", source: "def decide(state): ..." }, 200)
      .record();
    expect([replaced.strategy, replaced.history, replaced.updatedAt]).toEqual([
      { language: "python", source: "def decide(state): ..." },
      [js("first")],
      200,
    ]);
  });
  it("records the same source in another language as a change", () => {
    const replaced = draft.withStrategy({ language: "python", source: "first" }, 200);
    expect(replaced.record().history).toEqual([js("first")]);
  });
  it("does not record history when the strategy is unchanged", () => {
    expect(draft.withStrategy(js("first"), 200)).toBe(draft);
  });
});
describe("restoredPrevious", () => {
  it("brings back the most recent earlier strategy and removes it from history", () => {
    const restored = draft
      .withSource("second", 200)
      .withSource("third", 300)
      .restoredPrevious(400)
      .record();
    expect([restored.strategy, restored.history, restored.updatedAt]).toEqual([
      js("second"),
      [js("first")],
      400,
    ]);
  });
  it("restores an earlier language after a switch", () => {
    const switched = draft.withStrategy({ language: "python", source: "x" }, 200);
    expect(switched.restoredPrevious(300).record().strategy).toEqual(js("first"));
  });
  it("leaves a draft without history unchanged", () => {
    expect(draft.restoredPrevious(400)).toBe(draft);
  });
});
describe("withAppearance", () => {
  it("changes only the appearance and time", () => {
    expect(
      draft
        .withAppearance(
          {
            seed: 99,
            generatorVersion: 2,
            recipe: {
              silhouette: "ghost",
              paletteId: "moonlight",
              eyes: "round",
              mouth: "grin",
              accessory: "none",
            } as const,
          },
          500,
        )
        .record(),
    ).toEqual({
      ...draft.record(),
      appearance: {
        seed: 99,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      },
      updatedAt: 500,
    });
  });
});
describe("LocalDraftShape", () => {
  it("accepts a stored draft", () => {
    expect(readDraft(structuredClone(draft.record()))).toEqual(draft.record());
  });
  it("accepts a stored draft with history", () => {
    const edited = draft.withSource("second", 200).record();
    expect(readDraft(structuredClone(edited))).toEqual(edited);
  });
  it.each([
    ["nothing stored", undefined],
    ["an older schema", { ...draft.record(), schemaVersion: 0 }],
    [
      "a draft from before strategies named their language",
      { schemaVersion: 1, source: "x", appearance, updatedAt: 1, history: [] },
    ],
    ["the current shape under the earlier version", { ...draft.record(), schemaVersion: 1 }],
    ["a draft without a language", { ...draft.record(), strategy: { source: "x" } }],
    [
      "a malformed language name",
      { ...draft.record(), strategy: { language: "Java Script!", source: "x" } },
    ],
    [
      "oversized source",
      { ...draft.record(), strategy: { language: "javascript", source: "x".repeat(40_000) } },
    ],
    ["a damaged appearance", { ...draft.record(), appearance: { seed: "x" } }],
    ["a non-numeric time", { ...draft.record(), updatedAt: "yesterday" }],
    ["history that is not a list of strategies", { ...draft.record(), history: ["first"] }],
    [
      "history with a malformed strategy",
      { ...draft.record(), history: [{ language: "javascript" }] },
    ],
    [
      "history longer than ten entries",
      { ...draft.record(), history: Array.from({ length: 11 }, () => js("x")) },
    ],
  ])("ignores %s", (_description, value) => {
    void _description;
    expect(readDraft(value)).toBeUndefined();
  });
});
describe("withFork", () => {
  const fork = { itemId: "bot-1", revision: 3 };
  it("records the published revision the draft started from", () => {
    expect(draft.withFork(fork).record()).toEqual({ ...draft.record(), forkSource: fork });
  });
  it("keeps the fork source through every edit", () => {
    const forked = draft.withFork(fork).edited("x", 200).withSource("y", 300).record();
    expect(forked.forkSource).toEqual(fork);
  });
  it("reads a stored draft that has a fork source", () => {
    const forked = draft.withFork(fork).record();
    expect(readDraft(structuredClone(forked))).toEqual(forked);
  });
  it.each([
    ["a fork source with no revision", { itemId: "bot-1" }],
    ["a fork source with a zero revision", { itemId: "bot-1", revision: 0 }],
    ["a fork source with an extra field", { itemId: "bot-1", revision: 1, more: true }],
    ["a fork source that is not an object", "bot-1"],
    ["an empty item identifier", { itemId: "", revision: 1 }],
  ])("ignores a draft with %s", (_description, forkSource) => {
    void _description;
    expect(readDraft({ ...draft.record(), forkSource })).toBeUndefined();
  });
});
