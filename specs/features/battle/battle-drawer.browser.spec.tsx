import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { findOpponent, type Opponent } from "@src/core/opponents/roster";
import { BattleDrawer } from "@src/features/battle/battle-drawer";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const chaser = findOpponent("chaser") as Opponent;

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
