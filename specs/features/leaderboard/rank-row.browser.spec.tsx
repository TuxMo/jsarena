import { render, unmountAll } from "@specs/helpers/ui/render";
import { RankRow } from "@src/features/leaderboard/rank-row";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const entry = { displayName: "Gloom", handle: "ada", rating: 1210 };

describe("RankRow", () => {
  it("shows the position, bot name, owner handle, and rating as text", async () => {
    await render(
      <table>
        <tbody>
          <RankRow position={3} entry={entry} />
        </tbody>
      </table>,
    );

    await expect.element(page.getByRole("cell", { name: "3", exact: true })).toBeVisible();
    await expect.element(page.getByRole("cell", { name: "Gloom" })).toBeVisible();
    await expect.element(page.getByRole("cell", { name: "ada" })).toBeVisible();
    await expect.element(page.getByRole("cell", { name: "1210" })).toBeVisible();
    expect(document.querySelector("td[data-label='Rating']")?.textContent).toBe("1210");
  });
});
