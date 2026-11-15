import { blockedNorth, specDuelReplay } from "@specs/helpers/game/duel";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { DuelSide } from "@src/core/opponents/duel";
import { DuelSummary } from "@src/features/battle/duel/duel-summary";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const nameOf = (id: string) => (id === DuelSide.PLAYER.id ? "You" : "Chaser");

describe("DuelSummary", () => {
  it("names the winner and labels the result as local", async () => {
    await render(<DuelSummary replay={specDuelReplay([blockedNorth(1)])} nameOf={nameOf} />);
    await expect.element(page.getByText("Chaser wins as the last monster standing.")).toBeVisible();
    await expect.element(page.getByText("Local result. Not verified by a server.")).toBeVisible();
  });

  it("counts the rounds played", async () => {
    await render(
      <DuelSummary replay={specDuelReplay([blockedNorth(1), blockedNorth(3)])} nameOf={nameOf} />,
    );
    await expect.element(page.getByText("Rounds played: 3")).toBeVisible();
  });

  it("counts no rounds for a match that ended before anyone acted", async () => {
    await render(<DuelSummary replay={specDuelReplay([])} nameOf={nameOf} />);
    await expect.element(page.getByText("Rounds played: 0")).toBeVisible();
  });

  it("lists each monster's remaining health", async () => {
    await render(<DuelSummary replay={specDuelReplay([])} nameOf={nameOf} />);
    await expect.element(page.getByText("You: 10 of 10 health")).toBeVisible();
    await expect.element(page.getByText("Chaser: 6 of 10 health")).toBeVisible();
  });

  it("lists a single rejected action without a count", async () => {
    await render(<DuelSummary replay={specDuelReplay([blockedNorth(1)])} nameOf={nameOf} />);
    await expect
      .element(
        page.getByText(/^You tried to move north, but that is the edge of the map at \(0, -1\)\.$/),
      )
      .toBeVisible();
  });

  it("counts a repeated rejected action", async () => {
    await render(
      <DuelSummary replay={specDuelReplay([blockedNorth(1), blockedNorth(2)])} nameOf={nameOf} />,
    );
    await expect.element(page.getByText(/\(×2\)$/)).toBeVisible();
  });

  it("confirms when every action was legal", async () => {
    await render(<DuelSummary replay={specDuelReplay([])} nameOf={nameOf} />);
    await expect.element(page.getByText("Every action you chose was legal.")).toBeVisible();
  });
});
