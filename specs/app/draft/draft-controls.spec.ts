import { specController } from "@specs/helpers/game/draft-controller";
import { LocalDraft } from "@src/core/storage/draft";
import { describe, expect, it } from "vitest";

describe("DraftControls", () => {
  it("answers the strategy of the draft it controls", () => {
    const draft = LocalDraft.fresh(
      { language: "javascript", source: "return 1;" },
      { seed: 3, generatorVersion: 1 },
      1,
    ).record();
    expect(specController({ draft }).strategy()).toEqual({
      language: "javascript",
      source: "return 1;",
    });
  });
});
