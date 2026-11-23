import { expect, test } from "@playwright/test";

const PAGES = [
  { name: "landing", path: "/", ready: ".landing-journey" },
  { name: "tracks", path: "/learn", ready: ".track-list" },
  { name: "track-detail", path: "/learn/js", ready: ".lesson-list" },
] as const;

for (const pageCase of PAGES) {
  test(`${pageCase.name} matches its approved composition`, async ({ page }) => {
    await page.goto(pageCase.path);
    await page.locator(pageCase.ready).waitFor();
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("main")).toHaveScreenshot(`${pageCase.name}.png`, {
      animations: "disabled",
      maxDiffPixelRatio: 0.001,
    });
  });
}
