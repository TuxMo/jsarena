import { expect, test } from "@playwright/test";

const PAGES = [
  { name: "landing", path: "/", ready: ".landing-journey" },
  { name: "tracks", path: "/learn", ready: ".track-list" },
  { name: "track-detail", path: "/learn/js", ready: ".lesson-list" },
  {
    name: "lesson-workbench",
    path: "/learn/js/wandering-skeleton",
    ready: ".arena-canvas canvas",
  },
  { name: "battle-workbench", path: "/battle", ready: ".arena-canvas canvas" },
] as const;

const APPEARANCE_SEED = 424_242;

async function seedAppearance(page: import("@playwright/test").Page): Promise<void> {
  await page.addInitScript((seed) => {
    const randomValues = crypto.getRandomValues.bind(crypto);
    let available = true;
    crypto.getRandomValues = (array) => {
      if (!available || !(array instanceof Uint32Array) || array.length !== 1) {
        return randomValues(array);
      }
      available = false;
      array[0] = seed;
      return array;
    };
  }, APPEARANCE_SEED);
}

for (const pageCase of PAGES) {
  test(`${pageCase.name} matches its approved composition`, async ({ page }) => {
    await seedAppearance(page);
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
