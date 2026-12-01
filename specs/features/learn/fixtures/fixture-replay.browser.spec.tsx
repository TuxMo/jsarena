import { specActor, specArena } from "@specs/helpers/game/arena";
import { FAILED_EDGE, PASSED_CRYPT, specFixtureResult } from "@specs/helpers/game/lessons";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Hero } from "@src/core/challenges/objectives";
import { ReplayBuilder } from "@src/core/replay/record";
import { FixtureReplay } from "@src/features/learn/fixtures/fixture-replay";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

describe("FixtureReplay", () => {
  it("replays the fixture and ends with its verdict", async () => {
    await renderInApp(
      <FixtureReplay
        result={specFixtureResult(FAILED_EDGE)}
        action={<button type="button">Run</button>}
      />,
    );
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
    await expect.element(page.getByText("The edge of the map: Stepped on a trap.")).toBeVisible();
  });

  it("calls each practice dummy by its own name", async () => {
    const base = specFixtureResult(PASSED_CRYPT);
    const initial = specArena(
      ["..."],
      [
        specActor(Hero.ACTOR.id, { x: 0, y: 0 }),
        specActor("bat", { x: 2, y: 0 }, { team: "dummies" }),
      ],
    );
    const replay = new ReplayBuilder({
      scenario: base.replay.scenario,
      seed: 1,
      combatants: [
        ...base.replay.combatants,
        {
          actorId: "bat",
          role: "dummy",
          appearance: {
            seed: 2,
            generatorVersion: 2,
            recipe: {
              silhouette: "ghost",
              paletteId: "moonlight",
              eyes: "round",
              mouth: "grin",
              accessory: "none",
            } as const,
          },
          name: "Bat",
        },
      ],
      match: { initial, turns: [], final: initial, verdict: base.verdict },
    }).build();
    await renderInApp(
      <FixtureReplay result={{ ...base, replay }} action={<button type="button">Run</button>} />,
    );
    await expect.element(page.getByText(/^Bat at column 2, row 0/)).toBeInTheDocument();
  });
  it("calls the hero You on the board", async () => {
    await renderInApp(
      <FixtureReplay
        result={specFixtureResult(PASSED_CRYPT)}
        action={<button type="button">Run</button>}
      />,
    );
    await expect.element(page.getByText(/^You at column 0, row 0/)).toBeInTheDocument();
  });
});
