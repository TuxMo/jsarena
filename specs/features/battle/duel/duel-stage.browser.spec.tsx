import { specController } from "@specs/helpers/game/draft-controller";
import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { type Opponent, Opponents } from "@src/core/opponents/roster";
import { DuelStage } from "@src/features/battle/duel/duel-stage";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const chaser = Opponents.ROSTER.find("chaser") as Opponent;
const draft = specController().draft();
const launch = {
  required: true,
  running: false,
  available: true,
  onPlay: () => undefined,
  onStop: () => undefined,
  playLabel: "Run match",
};

describe("DuelStage", () => {
  it("shows the real duel setup before there is a match", async () => {
    await renderInApp(
      <DuelStage replay={undefined} opponent={chaser} draft={draft} launch={launch} />,
    );
    await expect.element(page.getByRole("figure", { name: "Arena, round 0" })).toBeVisible();
    await expect.element(page.getByText(/You at column/)).toBeVisible();
  });

  it("names its area for what it holds rather than repeating the result heading", async () => {
    await renderInApp(
      <DuelStage replay={undefined} opponent={chaser} draft={draft} launch={launch} />,
    );
    await expect.element(page.getByRole("region", { name: "Duel arena" })).toBeVisible();
  });
  it("replays the match", async () => {
    await renderInApp(
      <DuelStage
        replay={specDuelReplay([blockedNorth(1)])}
        opponent={chaser}
        draft={draft}
        launch={launch}
      />,
    );
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  });

  it("leaves the written summary to the details below the arena", async () => {
    await renderInApp(
      <DuelStage
        replay={specDuelReplay([blockedNorth(1)])}
        opponent={chaser}
        draft={draft}
        launch={launch}
      />,
    );
    await expect.element(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
    await expect.element(page.getByRole("heading", { name: "Result" })).not.toBeInTheDocument();
  });
});
