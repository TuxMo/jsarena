import { render, unmountAll } from "@specs/helpers/ui/render";
import { OwnBots } from "@src/features/leaderboard/own-bots";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("OwnBots", () => {
  it("shows the rank and rating of each of the player's ranked bots", async () => {
    const mine = [
      { displayName: "Gloom", rating: 1100, rank: 120 },
      { displayName: "Fang", rating: 1300, rank: 2 },
    ];
    await render(<OwnBots mine={mine} />);

    await expect.element(page.getByRole("heading", { name: "Your ranked bots" })).toBeVisible();
    await expect.element(page.getByText("Gloom: rank 120, rating 1100")).toBeVisible();
    await expect.element(page.getByText("Fang: rank 2, rating 1300")).toBeVisible();
  });

  it("says so when the player has no ranked bots", async () => {
    await render(<OwnBots mine={[]} />);

    await expect
      .element(page.getByText("You have no ranked bots yet. Publish a bot to join the ladder."))
      .toBeVisible();
  });
});
