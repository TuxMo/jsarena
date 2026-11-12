import { render, unmountAll } from "@specs/helpers/ui/render";
import { RouteBoundary } from "@src/app/shell/route-boundary";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

function Broken(): ReactElement {
  throw new Error("page exploded");
}

describe("RouteBoundary", () => {
  it("shows the page when nothing goes wrong", async () => {
    await render(
      <RouteBoundary>
        <p>All well</p>
      </RouteBoundary>,
    );
    await expect.element(page.getByText("All well")).toBeVisible();
  });

  it("replaces a broken page with a calm explanation", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await render(
      <RouteBoundary>
        <Broken />
      </RouteBoundary>,
    );
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent(
        "This page ran into a problem. Your saved code is safe. Try another page or reload this one.",
      );
  });
});
