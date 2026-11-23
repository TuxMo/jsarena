import { DraftSlot } from "@src/app/draft/draft-slot";
import { LoadedDraft } from "@src/app/draft/loaded-draft";
import { RerollMemory } from "@src/app/draft/reroll-memory";
import { LocalDraft } from "@src/core/storage/draft";
import { describe, expect, it, vi } from "vitest";

describe("RerollMemory", () => {
  it("offers no undo when nothing was remembered", () => {
    expect(RerollMemory.NONE.canUndo()).toBe(false);
  });
  it("offers an undo once an appearance was remembered", () => {
    expect(
      RerollMemory.NONE.remembering({
        seed: 1,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      }).canUndo(),
    ).toBe(true);
  });
});

describe("RerollMemory undo", () => {
  const draft = LocalDraft.fresh(
    { language: "javascript", source: "code" },
    {
      seed: 1,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    },
    1,
  ).record();
  const loaded = new LoadedDraft(
    DraftSlot.unsaved({ load: vi.fn(), save: vi.fn(), fallback: vi.fn() }),
    draft,
  );
  it("leaves the draft alone when nothing was remembered", () => {
    expect(RerollMemory.NONE.undo(loaded, 2)).toBe(loaded);
  });
  it("brings back the remembered appearance", () => {
    const remembered = RerollMemory.NONE.remembering({
      seed: 9,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
    expect(remembered.undo(loaded, 2).draft().appearance).toEqual({
      seed: 9,
      generatorVersion: 2,
      recipe: {
        silhouette: "ghost",
        paletteId: "moonlight",
        eyes: "round",
        mouth: "grin",
        accessory: "none",
      } as const,
    });
  });
});
