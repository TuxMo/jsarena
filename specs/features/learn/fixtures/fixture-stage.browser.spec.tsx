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
import { page } from "vitest/browser";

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
        finished={undefined}
        selected={undefined}
        onSelect={vi.fn()}
        attempt={attempt}
        action={<button type="button">Run</button>}
      />,
    );
    await expect.element(page.getByRole("figure", { name: "Arena, round 0" })).toBeVisible();
    await expect.element(page.getByText(/You at column/)).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Run" })).toBeVisible();
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  });

  it("names its area in the player's words", async () => {
    await renderInApp(
      <FixtureStage
        finished={undefined}
        selected={undefined}
        onSelect={vi.fn()}
        attempt={attempt}
        action={<button type="button">Run</button>}
      />,
    );
    await expect.element(page.getByRole("region", { name: "Lesson arena" })).toBeVisible();
  });
  it("shows the chosen fixture's replay with every result", async () => {
    await renderInApp(
      <FixtureStage
        finished={run}
        selected={run.results[1]}
        onSelect={vi.fn()}
        attempt={attempt}
        action={<button type="button">Run</button>}
      />,
    );
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Show The edge of the map" }))
      .toHaveAttribute("aria-pressed", "true");
  });
});
