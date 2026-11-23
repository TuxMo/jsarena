import { javascriptLesson } from "@specs/helpers/game/lessons";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { LocalDraft } from "@src/core/storage/draft";
import { CompletionKey } from "@src/core/storage/progress";
import type { LessonRun } from "@src/features/learn/run/lesson-run";
import { useLessonRun } from "@src/features/learn/run/use-lesson-run";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const lesson = javascriptLesson();
const RUN_TIMEOUT = { timeout: 15_000 };

type Probe = { current?: LessonRun; statuses?: string[]; gaps?: number };

function Harness({ source, probe }: { readonly source: string; readonly probe: Probe }) {
  const draft = LocalDraft.fresh(
    { language: "javascript", source },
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
  probe.current = useLessonRun(lesson, draft);
  probe.statuses?.push(probe.current.status());
  if (probe.current.finished() !== undefined && probe.current.selected() === undefined) {
    probe.gaps = (probe.gaps ?? 0) + 1;
  }
  return null;
}

function current(probe: Probe): LessonRun {
  return probe.current as LessonRun;
}

describe("useLessonRun", () => {
  it("has nothing to show before the first run", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness source={lesson.variant.starter} probe={probe} />);
    expect([
      current(probe).finished(),
      current(probe).selected(),
      current(probe).isRunning(),
    ]).toEqual([undefined, undefined, false]);
  });

  it("shows the first failing fixture once the run finishes", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness source={lesson.variant.starter} probe={probe} />);
    await act(async () => current(probe).start());
    await expect.poll(() => current(probe).selected()?.fixtureId, RUN_TIMEOUT).toBe("crypt");
  });

  it("lets the player choose another fixture", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness source={lesson.variant.starter} probe={probe} />);
    await act(async () => current(probe).start());
    await expect.poll(() => current(probe).finished(), RUN_TIMEOUT).toBeDefined();
    await act(async () => current(probe).select("edge"));
    expect(current(probe).selected()?.fixtureId).toBe("edge");
  });

  it("records the lesson as completed in its language when every fixture passes", async () => {
    const services = await specServices();
    const probe: Probe = {};
    await renderInApp(<Harness source={lesson.variant.solution} probe={probe} />, { services });
    await act(async () => current(probe).start());
    await expect
      .poll(
        async () =>
          (await services.progress.completed()).has(
            CompletionKey.of(lesson.challenge, "javascript").value(),
          ),
        RUN_TIMEOUT,
      )
      .toBe(true);
  });

  it("reports progress as fixtures finish", async () => {
    const probe: Probe = { statuses: [] };
    await renderInApp(<Harness source={lesson.variant.starter} probe={probe} />);
    await act(async () => current(probe).start());
    await expect.poll(() => current(probe).finished(), RUN_TIMEOUT).toBeDefined();
    expect(probe.statuses).toEqual(
      expect.arrayContaining(["Running your strategy…", "Ran 1 of 3 checks…"]),
    );
  });
  it("reports how many checks passed once the run finishes", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness source={lesson.variant.starter} probe={probe} />);
    await act(async () => current(probe).start());
    await expect.poll(() => current(probe).status(), RUN_TIMEOUT).toBe("Passed 0 of 3 checks.");
  });

  it("selects a check in the same moment the results arrive", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness source={lesson.variant.starter} probe={probe} />);
    await act(async () => current(probe).start());
    await expect.poll(() => current(probe).finished(), RUN_TIMEOUT).toBeDefined();
    expect(probe.gaps ?? 0).toBe(0);
  });

  it("notices when the code changes after a run", async () => {
    const probe: Probe = {};
    const { rerender } = await renderInApp(
      <Harness source={lesson.variant.solution} probe={probe} />,
    );
    await act(async () => current(probe).start());
    await expect.poll(() => current(probe).finished(), RUN_TIMEOUT).toBeDefined();
    const fresh = current(probe).isStale();
    await rerender(<Harness source={`${lesson.variant.solution}\n// edited`} probe={probe} />);
    expect([fresh, current(probe).isStale()]).toEqual([false, true]);
  });
});
