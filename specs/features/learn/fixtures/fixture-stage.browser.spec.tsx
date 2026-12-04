import { specController } from "@specs/helpers/game/draft-controller";
import {
  FAILED_EDGE,
  javascriptLesson,
  PASSED_CRYPT,
  specChallengeRun,
} from "@specs/helpers/game/lessons";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { FixtureStage } from "@src/features/learn/fixtures/fixture-stage";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const run = specChallengeRun([PASSED_CRYPT, FAILED_EDGE]);
const attempt = { challenge: javascriptLesson().challenge, ...specController().draft() };

describe("FixtureStage", () => {
  it("shows the first real fixture before there are results", async () => {
    await renderInApp(
      <FixtureStage
        selected={undefined}
        attempt={attempt}
        running={false}
        runnable
        stale={false}
        onPlay={vi.fn()}
        onStop={vi.fn()}
      />,
    );
    await expect.element(page.getByRole("figure", { name: "Arena, round 0" })).toBeVisible();
    await expect.element(page.getByText(/You at column/)).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Play" })).toBeEnabled();
    await expect.element(page.getByRole("button", { name: "Restart" })).toBeDisabled();
    await expect.element(page.getByRole("button", { name: "Previous turn" })).toBeDisabled();
    await expect.element(page.getByRole("button", { name: "Next turn" })).toBeDisabled();
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  });

  it("names its area in the player's words", async () => {
    await renderInApp(
      <FixtureStage
        selected={undefined}
        attempt={attempt}
        running={false}
        runnable
        stale={false}
        onPlay={vi.fn()}
        onStop={vi.fn()}
      />,
    );
    await expect.element(page.getByRole("region", { name: "Lesson arena" })).toBeVisible();
  });
  it("starts the lesson from Play without changing the toolbar", async () => {
    const onPlay = vi.fn();
    await renderInApp(
      <FixtureStage
        selected={undefined}
        attempt={attempt}
        running={false}
        runnable
        stale={false}
        onPlay={onPlay}
        onStop={vi.fn()}
      />,
    );
    await userEvent.click(page.getByRole("button", { name: "Play" }));
    expect(onPlay).toHaveBeenCalledOnce();
  });

  it("replaces Play with Stop while the lesson executes", async () => {
    const onStop = vi.fn();
    await renderInApp(
      <FixtureStage
        selected={undefined}
        attempt={attempt}
        running
        runnable
        stale={false}
        onPlay={vi.fn()}
        onStop={onStop}
      />,
    );
    await userEvent.click(page.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledOnce();
  });

  it("shows the chosen fixture's replay without covering its controls", async () => {
    await renderInApp(
      <FixtureStage
        selected={run.results[1]}
        attempt={attempt}
        running={false}
        runnable
        stale={false}
        onPlay={vi.fn()}
        onStop={vi.fn()}
      />,
    );
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "Check results" }))
      .not.toBeInTheDocument();
  });
});
