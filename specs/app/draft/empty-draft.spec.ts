import { DraftClock, DraftMoment } from "@src/app/draft/draft-clock";
import { DraftSender } from "@src/app/draft/draft-sender";
import { DraftSlot } from "@src/app/draft/draft-slot";
import { type DraftState, EmptyDraft } from "@src/app/draft/draft-state";
import { LoadedDraft } from "@src/app/draft/loaded-draft";
import { LocalDraft } from "@src/core/storage/draft";
import { describe, expect, it, vi } from "vitest";

const SOURCE = { load: vi.fn(), save: vi.fn(), fallback: vi.fn() };
const DRAFT = LocalDraft.fresh(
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
const EMPTY: DraftState = EmptyDraft.START;
const SENDER = new DraftSender(vi.fn(), new DraftClock(vi.fn(), vi.fn()));

describe("EmptyDraft", () => {
  it("offers no controls until a draft arrives", () => {
    expect(EMPTY.controls(SOURCE, SENDER)).toBeUndefined();
  });
  it("offers controls for the draft that arrived", () => {
    const ready = EMPTY.arrived(new LoadedDraft(DraftSlot.unsaved(SOURCE), DRAFT));
    expect(ready.controls(SOURCE, SENDER)?.draft()).toBe(DRAFT);
  });
  it("ignores a change that comes before any draft", () => {
    expect(EMPTY.apply((state) => state, new DraftMoment(1, 1))).toBe(EMPTY);
  });
  it("has nothing to save", () => {
    expect(EMPTY.persist()).toBeUndefined();
  });
});
