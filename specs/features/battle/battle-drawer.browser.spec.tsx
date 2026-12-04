import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { type Opponent, Opponents } from "@src/core/opponents/roster";
import { BattleDrawer } from "@src/features/battle/battle-drawer";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const chaser = Opponents.ROSTER.find("chaser") as Opponent;

describe("BattleDrawer", () => {
  it("asks for a match before there is anything to show", async () => {
    await renderInApp(<BattleDrawer replay={undefined} opponent={chaser} diagnostic={undefined} />);
    await expect
      .element(page.getByText("Run your strategy to see the results here."))
      .toBeVisible();
  });

  it("summarizes a finished match, naming the opponent", async () => {
    const replay = specDuelReplay([blockedNorth(1)]);
    await renderInApp(<BattleDrawer replay={replay} opponent={chaser} diagnostic={undefined} />);
    await expect.element(page.getByRole("heading", { name: "Result" })).toBeVisible();
    await expect.element(page.getByText("Chaser wins as the last monster standing.")).toBeVisible();
    await expect.element(page.getByRole("list", { name: "Turn log" })).toBeVisible();
  });

  it("offers the player API on its own tab", async () => {
    await renderInApp(<BattleDrawer replay={undefined} opponent={chaser} diagnostic={undefined} />);
    await userEvent.click(page.getByRole("button", { name: "Player API" }));
    await expect.element(page.getByRole("heading", { name: "What decide receives" })).toBeVisible();
  });

  it("opens the problems when there is one", async () => {
    const diagnostic = { kind: "timeout" as const, detail: "250" };
    await renderInApp(
      <BattleDrawer replay={undefined} opponent={chaser} diagnostic={diagnostic} />,
    );
    await expect.element(page.getByRole("alert")).toBeVisible();
  });
});

describe("BattleDrawer ranked tab", () => {
  it("offers ranked play on its own tab", async () => {
    await renderInApp(<BattleDrawer replay={undefined} opponent={chaser} diagnostic={undefined} />);
    await userEvent.click(page.getByRole("button", { name: "Ranked", exact: true }));
    await expect.element(page.getByText("Sign in to play ranked battles.")).toBeVisible();
  });
});
