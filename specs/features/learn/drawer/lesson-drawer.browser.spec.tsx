import { javascriptLesson, PASSED_CRYPT, specChallengeRun } from "@specs/helpers/game/lessons";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";

import { Latest } from "@src/app/remote/latest";
import { RunChannel } from "@src/app/run/run-channel";
import { RunControls } from "@src/app/run/run-controls";
import { RunLaunch } from "@src/app/run/run-launch";
import { Finished, Idle } from "@src/app/run/run-state";
import type { ChallengeRun } from "@src/core/challenges/evaluate";
import { LocalDraft } from "@src/core/storage/draft";
import { LessonDrawer, type LessonDrawerProps } from "@src/features/learn/drawer/lesson-drawer";
import { LessonAttempt, LessonEvaluation } from "@src/features/learn/run/lesson-evaluation";
import { LessonMemory, LessonRecall } from "@src/features/learn/run/lesson-memory";
import { LessonRun } from "@src/features/learn/run/lesson-run";
import { LessonStart } from "@src/features/learn/run/lesson-start";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const lesson = javascriptLesson();
const draft = LocalDraft.fresh(
  { language: "javascript", source: "return 1;" },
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
const runtimes = { decide: () => Promise.reject(new Error("not run")) };
type Shown = { readonly finished?: ChallengeRun; readonly stale?: boolean };
function lessonRun({ finished, stale = false }: Shown = {}): LessonRun {
  const evaluation = new LessonEvaluation(new LessonAttempt(lesson, draft), runtimes);
  const recall = LessonRecall.NONE.remembered(stale ? "return 2;" : "return 1;");
  const start = new LessonStart(evaluation, new LessonMemory(recall, vi.fn()));
  const state = finished === undefined ? Idle.AT_REST : new Finished(finished);
  const launch = new RunLaunch({ cancel: vi.fn() }, new RunChannel(new Latest(), vi.fn()));
  return new LessonRun(new RunControls(state, launch), start);
}
function props(shown: Shown = {}): LessonDrawerProps {
  return {
    lesson,
    run: lessonRun(shown),
    diagnostic: undefined,
    onBattle: vi.fn(),
    onReveal: vi.fn(),
  };
}
describe("LessonDrawer", () => {
  it("asks for a run before there is anything to show", async () => {
    await renderInApp(<LessonDrawer {...props()} />);
    await expect.element(page.getByText("Press Play to see the results here.")).toBeVisible();
  });

  it("congratulates a passing run", async () => {
    const finished = specChallengeRun([PASSED_CRYPT]);
    await renderInApp(<LessonDrawer {...props({ finished })} />);
    await expect.element(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Show The crypt" })).toBeVisible();
    await expect
      .element(page.getByText("Press Play or Next turn to watch the turns."))
      .toBeVisible();
  });

  it("withdraws the congratulations once the code has changed", async () => {
    const finished = specChallengeRun([PASSED_CRYPT]);
    await renderInApp(<LessonDrawer {...props({ finished, stale: true })} />);
    await expect.element(page.getByText(/Your code changed since playback/)).toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "Lesson complete" }))
      .not.toBeInTheDocument();
  });

  it("offers the hints on their own tab", async () => {
    await renderInApp(<LessonDrawer {...props()} />);
    await userEvent.click(page.getByRole("button", { name: "Hints" }));
    await expect.element(page.getByRole("button", { name: "Show a hint" })).toBeVisible();
  });

  it("offers the player API on its own tab", async () => {
    await renderInApp(<LessonDrawer {...props()} />);
    await userEvent.click(page.getByRole("button", { name: "Player API" }));
    await expect.element(page.getByRole("heading", { name: "What decide receives" })).toBeVisible();
  });

  it("opens the problems when there is one", async () => {
    const diagnostic = { kind: "timeout" as const, detail: "250" };
    await renderInApp(<LessonDrawer {...props()} diagnostic={diagnostic} />);
    await expect.element(page.getByRole("alert")).toBeVisible();
  });
});
