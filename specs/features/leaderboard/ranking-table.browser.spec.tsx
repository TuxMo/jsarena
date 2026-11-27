import { render, unmountAll } from "@specs/helpers/ui/render";
import { RankingTable } from "@src/features/leaderboard/ranking-table";
import "@src/features/leaderboard/styles.css";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const entries = [
  { displayName: "Gloom", handle: "ada", rating: 1210 },
  { displayName: "Fang", handle: "grace", rating: 1190 },
  { displayName: "Wisp", handle: "lin", rating: 1170 },
];

describe("RankingTable", () => {
  it("names the table and its columns", async () => {
    await render(<RankingTable entries={entries} />);

    await expect
      .element(page.getByRole("table", { name: "Top rated bots, highest rating first" }))
      .toBeVisible();
    await expect.element(page.getByRole("columnheader", { name: "Rank" })).toBeVisible();
    await expect.element(page.getByRole("columnheader", { name: "Rating" })).toBeVisible();
  });

  it("numbers the rows from 1 in the order given", async () => {
    await render(<RankingTable entries={entries} />);

    const rows = page.getByRole("row");
    await expect.element(rows.nth(1)).toHaveTextContent("1Gloomada1210");
    await expect.element(rows.nth(2)).toHaveTextContent("2Fanggrace1190");
  });

  it("honors the leading monsters on the podium", async () => {
    await render(<RankingTable entries={entries} />);

    await expect.element(page.getByRole("img", { name: /^Gloom:/ })).toBeVisible();
    await expect.element(page.getByRole("img", { name: /^Fang:/ })).toBeVisible();
  });

  it("stages the champion above the supporting podium characters", async () => {
    const { container } = await render(<RankingTable entries={entries} />);
    const portraits = [...container.querySelectorAll(".ranking-podium .monster-portrait")];
    const widths = portraits.map((portrait) => portrait.getBoundingClientRect().width);
    expect(widths[0]).toBeGreaterThan(widths[1] ?? Number.MAX_VALUE);
  });
});
