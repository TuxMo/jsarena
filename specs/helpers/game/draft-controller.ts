import type { DraftController } from "@src/app/use-draft";
import { type Draft, newDraft } from "@src/core/storage/draft";
import { vi } from "vitest";

export function specController(overrides: Partial<DraftController> = {}): DraftController {
  const draft: Draft = newDraft(
    { language: "javascript", source: "function decide() {}" },
    { seed: 7, generatorVersion: 1 },
    1,
  );
  return {
    draft,
    canUndoReroll: false,
    edit: vi.fn(),
    replace: vi.fn(),
    restore: vi.fn(),
    adopt: vi.fn(),
    reroll: vi.fn(),
    undoReroll: vi.fn(),
    ...overrides,
  };
}
