import { render, unmountAll } from "@specs/helpers/ui/render";
import { MediaQuery } from "@src/app/shell/media/media-query";
import { useMediaQuery } from "@src/app/shell/media/use-media-query";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  await page.viewport(1280, 900);
});

function Probe() {
  return <output>{String(useMediaQuery(MediaQuery.NARROW))}</output>;
}

describe("useMediaQuery", () => {
  it("reports whether the query matches now", async () => {
    await page.viewport(800, 600);
    await render(<Probe />);
    await expect.element(page.getByRole("status")).toHaveTextContent("true");
  });

  it("follows the window as it changes size", async () => {
    await page.viewport(800, 600);
    await render(<Probe />);
    await page.viewport(1200, 800);
    await expect.element(page.getByRole("status")).toHaveTextContent("false");
  });
});
