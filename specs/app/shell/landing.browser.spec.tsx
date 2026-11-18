import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Landing } from "@src/app/shell/landing";
import { Challenges } from "@src/core/challenges/catalog";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

describe("Landing", () => {
  it("starts debugging at the first lesson", async () => {
    await renderInApp(<Landing />);
    await expect
      .element(page.getByRole("link", { name: "Start debugging" }))
      .toHaveAttribute("href", `/learn/${Challenges.createAll().all()[0].id}`);
  });

  it("offers the Monster Pit and the gallery", async () => {
    await renderInApp(<Landing />);
    await expect
      .element(page.getByRole("link", { name: "Enter the Monster Pit" }))
      .toHaveAttribute("href", "/battle");
    await expect
      .element(page.getByRole("link", { name: /gallery/i }))
      .toHaveAttribute("href", "/monsters");
  });
});
