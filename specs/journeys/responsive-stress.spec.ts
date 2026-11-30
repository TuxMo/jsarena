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

test("narrow desktop battle tools stay inside the editor", async ({ page }) => {
  await page.setViewportSize({ width: 1230, height: 812 });
  await page.goto("/battle");
  await page.getByRole("button", { name: "Import strategy" }).waitFor();
  const heading = page.locator(".editor-panel .panel-head");
  for (const tool of await heading.locator(":scope > *").all()) {
    await expectContainedBy(heading, tool);
  }
});

test("narrow desktop monster traits keep labels inside their choices", async ({ page }) => {
  await page.setViewportSize({ width: 1230, height: 812 });
  await page.goto("/monsters");
  const palette = page.getByRole("group", { name: "Palette" });
  await palette.waitFor();
  for (const option of await palette.locator("label").all()) {
    await expectTextContained(option);
  }
});

test("phone lesson guides leave a readable text column", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/js");
  const copy = await page.locator(".lesson-copy").first().boundingBox();
  expect(copy?.width).toBeGreaterThanOrEqual(150);
});

test("phone learning seals stay behind their procedural guides", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  await expectSealAbove(page, ".track-card", ".next-up");
});

test("landing routes use chamfered arena plaques", async ({ page }) => {
  await page.goto("/");
  const actions = page.locator(".landing-actions .call-to-action");
  await expect(actions).toHaveCount(2);
  await expect(actions.first()).not.toHaveCSS("clip-path", "none");
});

test("track summary centers its guide and preserves authored title case", async ({ page }) => {
  await page.goto("/learn/js");
  const header = page.locator(".course-header");
  const offset = await header.evaluate((element) => {
    const headerBox = element.getBoundingClientRect();
    const guideBox = element.querySelector(".monster-portrait")?.getBoundingClientRect();
    return Math.abs(
      headerBox.x + headerBox.width / 2 - (guideBox?.x ?? 0) - (guideBox?.width ?? 0) / 2,
    );
  });
  expect(offset).toBeLessThanOrEqual(2);
  await expect(header.locator("h2")).toHaveCSS("text-transform", "none");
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

async function expectContainedBy(
  container: ReturnType<Page["locator"]>,
  child: ReturnType<Page["locator"]>,
): Promise<void> {
  const outer = await container.boundingBox();
  const inner = await child.boundingBox();
  expect(inner?.x).toBeGreaterThanOrEqual(outer?.x ?? 0);
  expect((inner?.x ?? 0) + (inner?.width ?? 0)).toBeLessThanOrEqual(
    (outer?.x ?? 0) + (outer?.width ?? 0),
  );
}

async function expectTextContained(option: ReturnType<Page["locator"]>): Promise<void> {
  const label = await option.boundingBox();
  const text = await option.locator("span:last-child").boundingBox();
  expect(text?.x).toBeGreaterThanOrEqual(label?.x ?? 0);
  expect(text?.height).toBeLessThanOrEqual(12);
  expect((text?.x ?? 0) + (text?.width ?? 0)).toBeLessThanOrEqual(
    (label?.x ?? 0) + (label?.width ?? 0),
  );
}

async function expectSealAbove(
  page: Page,
  cardSelector: string,
  textSelector: string,
): Promise<void> {
  const positions = await page
    .locator(cardSelector)
    .first()
    .evaluate((card, selector) => {
      const top = Number.parseFloat(getComputedStyle(card, "::before").top);
      const text = card.querySelector(selector as string)?.getBoundingClientRect();
      return { seal: card.getBoundingClientRect().top + top, text: text?.top ?? 0 };
    }, textSelector);
  expect(positions.seal).toBeLessThanOrEqual(positions.text - 15);
}
