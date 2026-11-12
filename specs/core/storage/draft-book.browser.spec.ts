import { newDraft } from "@src/core/storage/draft";
import { DraftBook } from "@src/core/storage/draft-book";
import { LocalStore } from "@src/core/storage/local-store";
import { describe, expect, it } from "vitest";

const appearance = { seed: 4, generatorVersion: 1 };

function javascript(source: string) {
  return newDraft({ language: "javascript", source }, appearance, 1);
}

async function book(): Promise<{ drafts: DraftBook; store: LocalStore }> {
  const store = await LocalStore.open({ name: `jsarena-spec-${crypto.randomUUID()}` });
  return { drafts: new DraftBook(store), store };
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
    const drafts = new DraftBook(await LocalStore.open({ name: "unused", factory: undefined }));
    expect(await drafts.saveBattleDraft("draft-1", javascript("code"))).toBe(false);
  });
});
