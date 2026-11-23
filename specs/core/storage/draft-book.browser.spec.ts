import { LocalDraft } from "@src/core/storage/draft";
import { DraftBook } from "@src/core/storage/draft-book";
import { LocalStore } from "@src/core/storage/local-store";
import { describe, expect, it, vi } from "vitest";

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

function javascript(source: string) {
  return LocalDraft.fresh({ language: "javascript", source }, appearance, 1).record();
}

async function book() {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  const saved = vi.fn();
  return { drafts: new DraftBook(store, saved), store, saved };
}

describe("DraftBook", () => {
  it("saves and loads a lesson draft by challenge and language", async () => {
    const { drafts } = await book();
    await drafts.saveLearnDraft("wandering-skeleton", javascript("fixed code"));
    expect(await drafts.learnDraft("wandering-skeleton", "javascript")).toEqual(
      javascript("fixed code"),
    );
  });

  it("keeps one lesson's drafts in different languages apart", async () => {
    const { drafts } = await book();
    await drafts.saveLearnDraft("wandering-skeleton", javascript("one"));
    expect(await drafts.learnDraft("wandering-skeleton", "python")).toBeUndefined();
  });

  it("keeps lesson drafts for different challenges apart", async () => {
    const { drafts } = await book();
    await drafts.saveLearnDraft("wandering-skeleton", javascript("one"));
    expect(await drafts.learnDraft("endless-patrol", "javascript")).toBeUndefined();
  });

  it("saves and loads a battle draft by ID", async () => {
    const { drafts } = await book();
    await drafts.saveBattleDraft("draft-1", javascript("battle code"));
    expect(await drafts.battleDraft("draft-1")).toEqual(javascript("battle code"));
  });

  it("ignores a stored record that is not a valid draft", async () => {
    const { drafts, store } = await book();
    await store.write("learn:wandering-skeleton:javascript", { strategy: 42 });
    expect(await drafts.learnDraft("wandering-skeleton", "javascript")).toBeUndefined();
  });

  it("reports whether a save reached storage", async () => {
    const { drafts } = await book();
    expect(await drafts.saveLearnDraft("wandering-skeleton", javascript("code"))).toBe(true);
  });

  it("reports saves as not stored when storage is unavailable", async () => {
    const unavailable = await LocalStore.open({ name: "unused", factory: undefined });
    const saved = vi.fn();
    const drafts = new DraftBook(unavailable, saved);
    expect(await drafts.saveBattleDraft("draft-1", javascript("code"))).toBe(false);
  });
});
describe("DraftBook save notices", () => {
  it("names the lesson draft key once a lesson draft is stored", async () => {
    const { drafts, saved } = await book();
    await drafts.saveLearnDraft("wandering-skeleton", javascript("code"));
    expect(saved).toHaveBeenCalledExactlyOnceWith("learn:wandering-skeleton:javascript");
  });
  it("names the battle draft key once a battle draft is stored", async () => {
    const { drafts, saved } = await book();
    await drafts.saveBattleDraft("draft-1", javascript("code"));
    expect(saved).toHaveBeenCalledExactlyOnceWith("battle:draft-1");
  });
  it("stays silent when the draft did not reach storage", async () => {
    const unavailable = await LocalStore.open({ name: "unused", factory: undefined });
    const saved = vi.fn();
    await new DraftBook(unavailable, saved).saveBattleDraft("draft-1", javascript("code"));
    expect(saved).not.toHaveBeenCalled();
  });
});
