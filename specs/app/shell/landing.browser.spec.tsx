import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { AppRoute } from "@src/app/routes/app-route";
import { Landing } from "@src/app/shell/landing";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

describe("Landing", () => {
  it("starts learning at the first lesson", async () => {
    await renderInApp(<Landing />);
    await expect
      .element(page.getByRole("link", { name: "Start learning" }))
      .toHaveAttribute("href", AppRoute.LEARN.intro());
  });

  it("offers the Monster Pit without promoting Monster Lab", async () => {
    await renderInApp(<Landing />);
    await expect
      .element(page.getByRole("link", { name: "Enter the pit" }))
      .toHaveAttribute("href", "/battle");
    await expect
      .element(page.getByRole("link", { name: /monster gallery/i }))
      .not.toBeInTheDocument();
  });

  it("explains the repair, replay, and battle journey", async () => {
    await renderInApp(<Landing />);
    await expect.element(page.getByText("Repair code")).toBeVisible();
    await expect.element(page.getByText("Watch it run")).toBeVisible();
    await expect.element(page.getByText("Battle monsters")).toBeVisible();
  });

  it("stages three procedural monsters in the arena", async () => {
    await renderInApp(<Landing />);
    await expect.element(page.getByRole("img", { name: /^Arena guardian:/ })).toBeVisible();
    await expect.element(page.getByRole("img", { name: /^Arena rival:/ })).toBeVisible();
    await expect.element(page.getByRole("img", { name: /^Arena scout:/ })).toBeVisible();
  });
});
