import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { FirstPublished } from "@src/features/gallery/entry/first-published";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("FirstPublished", () => {
  it("shows the first-published date in words, in UTC", async () => {
    await renderInApp(<FirstPublished at={Date.UTC(2026, 9, 31, 23, 59)} />);
    await expect.element(page.getByText("First published Oct 31, 2026")).toBeVisible();
  });

  it("marks the date up as a machine-readable time", async () => {
    const { container } = await renderInApp(<FirstPublished at={Date.UTC(2026, 9, 31, 23, 59)} />);
    expect(container.querySelector("time")?.getAttribute("datetime")).toBe("2026-10-31");
  });
});
