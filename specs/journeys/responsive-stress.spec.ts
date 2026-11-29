import { expect, type Page, test } from "@playwright/test";

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 667 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1672, height: 941 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
] as const;

const ROUTES = [
  ["landing", "/"],
  ["learning catalogue", "/learn"],
  ["track detail", "/learn/js"],
  ["lesson workbench", "/learn/js/wandering-skeleton"],
  ["battle workbench", "/battle"],
  ["monster lab", "/monsters"],
  ["gallery", "/gallery"],
  ["bot detail", "/gallery/missing-bot"],
  ["leaderboard", "/leaderboard"],
] as const;

for (const [name, route] of ROUTES) {
  test(`${name} remains composed at every production stress viewport`, async ({ page }) => {
    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      await page.goto(route);
      await page.locator("main").waitFor();
      await expectNoHorizontalOverflow(page);
    }
  });
}

test("phone composition survives two-hundred-percent text zoom", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  const trackLink = page.getByRole("link", { name: /^(start|continue)/i }).first();
  await trackLink.waitFor();
  await page.addStyleTag({ content: ":root { font-size: 200%; }" });
  await expectNoHorizontalOverflow(page);
  await expect(trackLink).toBeVisible();
});

test("editor remains reachable above a phone virtual keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/js/wandering-skeleton");
  await page.getByRole("tab", { name: "Code" }).click();
  await page.setViewportSize({ width: 390, height: 420 });
  await expect(page.locator(".cm-editor")).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("high-density rendering preserves the arena composition", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto("/battle");
  await expect(page.locator("canvas")).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await context.close();
});

test("phone shell respects safe-area insets", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.addStyleTag({
    content: ":root { --safe-area: 0 24px 18px; }",
  });
  const insets = await page.locator(".app").evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.paddingLeft, style.paddingRight, style.paddingBottom];
  });
  expect(Number.parseFloat(insets[0] ?? "0")).toBeGreaterThanOrEqual(24);
  expect(Number.parseFloat(insets[1] ?? "0")).toBeGreaterThanOrEqual(24);
  expect(Number.parseFloat(insets[2] ?? "0")).toBeGreaterThanOrEqual(18);
});

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const widths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    overflow: Array.from(document.querySelectorAll("body *"))
      .filter(
        (element) =>
          element.getBoundingClientRect().right > window.innerWidth ||
          element.scrollWidth > element.clientWidth,
      )
      .sort(
        (left, right) =>
          right.scrollWidth - right.clientWidth - (left.scrollWidth - left.clientWidth),
      )
      .slice(0, 5)
      .map((element) => {
        const box = element.getBoundingClientRect();
        return `${element.tagName}.${element.className}:${box.left}/${box.width}/${box.right}/${element.clientWidth}/${element.scrollWidth}`;
      }),
    viewport: window.innerWidth,
  }));
  expect(widths.document, widths.overflow.join(", ")).toBeLessThanOrEqual(widths.viewport);
}
