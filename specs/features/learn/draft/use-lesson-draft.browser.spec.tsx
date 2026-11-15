import { javascriptLesson } from "@specs/helpers/game/lessons";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import type { DraftControls } from "@src/app/draft/draft-controls";
import type { LessonDraft } from "@src/features/learn/draft/lesson-draft";
import { useLessonDraft } from "@src/features/learn/draft/use-lesson-draft";
import { afterEach, describe, expect, it } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});
const lesson = javascriptLesson();
type DraftProbe = { current?: LessonDraft };
function DraftHarness({ probe }: { readonly probe: DraftProbe }) {
  probe.current = useLessonDraft(lesson);
  return null;
}
function controllerOf(probe: DraftProbe): DraftControls | undefined {
  return probe.current?.show({ loading: () => undefined, ready: (controller) => controller });
}
describe("useLessonDraft", () => {
  it("starts from the lesson's starter code in its language", async () => {
    const probe: DraftProbe = {};
    await renderInApp(<DraftHarness probe={probe} />);
    await expect
      .poll(() => controllerOf(probe)?.draft().strategy)
      .toEqual({
        language: "javascript",
        source: lesson.variant.starter,
      });
  });
});
