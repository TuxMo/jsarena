import { javascriptLesson, PASSED_CRYPT, specChallengeRun } from "@specs/helpers/game/lessons";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { LessonDrawer, type LessonDrawerProps } from "@src/features/learn/lesson-drawer";
import type { LessonRun } from "@src/features/learn/use-lesson-run";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const idle: LessonRun = {
  running: false,
  status: "",
  finished: undefined,
  stale: false,
  selected: undefined,
  select: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
};

function props(overrides: Partial<LessonRun> = {}): LessonDrawerProps {
  return {
    lesson: javascriptLesson(),
    run: { ...idle, ...overrides },
    diagnostic: undefined,
    onBattle: vi.fn(),
    onReveal: vi.fn(),
  };
}

describe("LessonDrawer", () => {
  it("asks for a run before there is anything to show", async () => {
    await renderInApp(<LessonDrawer {...props()} />);
    await expect
      .element(page.getByText("Run your strategy to see the results here."))
      .toBeVisible();
  });

  it("congratulates a passing run", async () => {
    const finished = specChallengeRun([PASSED_CRYPT]);
    await renderInApp(<LessonDrawer {...props({ finished })} />);
    await expect.element(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  });

  it("withdraws the congratulations once the code has changed", async () => {
    const finished = specChallengeRun([PASSED_CRYPT]);
    await renderInApp(<LessonDrawer {...props({ finished, stale: true })} />);
    await expect.element(page.getByText(/Your code changed since this run/)).toBeVisible();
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
