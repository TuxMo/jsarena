import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { ResponsiveOpponent } from "@src/features/battle/opponent/responsive-opponent";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  await page.viewport(1280, 900);
});

const choice = { selectedId: "chaser", onChoose: vi.fn(), disabled: false };

describe("ResponsiveOpponent", () => {
  it("shows the real opponent rail on a phone", async () => {
    await page.viewport(390, 844);
    await renderInApp(<ResponsiveOpponent choice={choice} />);
    await expect.element(page.getByRole("radio", { name: /Hungry Chaser/ })).toBeVisible();
  });

  it("opens the compact opponent picker on a tablet", async () => {
    await page.viewport(800, 900);
    await renderInApp(<ResponsiveOpponent choice={choice} />);
    await expect.element(page.getByRole("button", { name: /Opponent:/ })).toBeVisible();
  });
});
