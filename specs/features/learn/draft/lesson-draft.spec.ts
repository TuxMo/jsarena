import { specController } from "@specs/helpers/game/draft-controller";
import { LessonDraft } from "@src/features/learn/draft/lesson-draft";
import { describe, expect, it } from "vitest";

const views = { loading: () => "loading", ready: () => "ready" };
describe("LessonDraft", () => {
  it("shows the loading view until the draft arrived", () => {
    expect(new LessonDraft(undefined).show(views)).toBe("loading");
  });
  it("hands the controls to the ready view once the draft arrived", () => {
    const controller = specController();
    const shown = new LessonDraft(controller).show({
      loading: () => undefined,
      ready: (given) => given,
    });
    expect(shown).toBe(controller);
  });
});
