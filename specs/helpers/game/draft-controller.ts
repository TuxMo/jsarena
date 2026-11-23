import { DraftClock } from "@src/app/draft/draft-clock";
import { DraftControls } from "@src/app/draft/draft-controls";
import { DraftSender } from "@src/app/draft/draft-sender";
import { DraftSlot } from "@src/app/draft/draft-slot";
import type { DraftSource } from "@src/app/draft/draft-source";
import { ReadyDraft } from "@src/app/draft/draft-state";
import { LoadedDraft } from "@src/app/draft/loaded-draft";
import { RerollMemory } from "@src/app/draft/reroll-memory";
import { type Draft, LocalDraft } from "@src/core/storage/draft";
import { vi } from "vitest";

export type SpecControllerOverrides = {
  readonly draft?: Draft;
  readonly canUndoReroll?: boolean;
};

const COMMANDS = [
  "edit",
  "replace",
  "restore",
  "adopt",
  "adoptAppearance",
  "reroll",
  "undoReroll",
] as const;

export function specController(overrides: SpecControllerOverrides = {}): DraftControls {
  const draft: Draft =
    overrides.draft ??
    LocalDraft.fresh(
      { language: "javascript", source: "function decide() {}" },
      {
        seed: 7,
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
  const source: DraftSource = { load: vi.fn(), save: vi.fn(), fallback: vi.fn() };
  const memory = overrides.canUndoReroll
    ? RerollMemory.NONE.remembering(draft.appearance)
    : RerollMemory.NONE;
  const sender = new DraftSender(vi.fn(), new DraftClock(vi.fn(), vi.fn()));
  const controls = new DraftControls(
    new ReadyDraft(new LoadedDraft(DraftSlot.unsaved(source), draft), memory),
    sender,
  );
  for (const command of COMMANDS) {
    vi.spyOn(controls, command).mockImplementation(() => undefined);
  }
  return controls;
}
