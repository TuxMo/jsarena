import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { NotFound } from "@src/app/shell/not-found";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

describe("NotFound", () => {
  it("explains the missing page and leads home", async () => {
    await renderInApp(<NotFound />);
    await expect.element(page.getByRole("heading", { name: "This crypt is empty" })).toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "Back to the entrance" }))
      .toHaveAttribute("href", "/");
  });
});
