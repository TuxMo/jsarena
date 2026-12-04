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
  await expect(actions.first()).toHaveCSS("border-radius", "0px");
  await expect(actions.first()).toHaveCSS("align-items", "center");
  await expect(actions.first()).toHaveCSS("justify-content", "center");
});

test("desktop landing hero keeps both primary actions fully visible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/");
  const hero = page.locator(".landing-hero");
  for (const action of await page.locator(".landing-actions .call-to-action").all()) {
    await expectContainedBy(hero, action);
    await expect(action).toBeInViewport();
  }
});

test("wide learning cards retain visible outer borders at default zoom", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/learn");
  const cards = page.locator(".track-card");
  const first = await cards.first().boundingBox();
  const last = await cards.last().boundingBox();
  expect(first?.x).toBeGreaterThanOrEqual(16);
  expect((last?.x ?? 0) + (last?.width ?? 0)).toBeLessThanOrEqual(1424);
  for (const card of await cards.all()) {
    const cardBox = await card.boundingBox();
    const actionBox = await card.locator(".track-action").boundingBox();
    const bottomInset =
      (cardBox?.y ?? 0) + (cardBox?.height ?? 0) - (actionBox?.y ?? 0) - (actionBox?.height ?? 0);
    expect(bottomInset).toBeGreaterThanOrEqual(8);
  }
});

for (const [name, route, selector] of [
  ["learning catalogue", "/learn", ".track-selector"],
  ["track detail", "/learn/js", ".lesson-list"],
  ["gallery", "/gallery", ".gallery"],
  ["leaderboard", "/leaderboard", ".leaderboard"],
] as const) {
  test(`${name} keeps page gutters visible at default zoom`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    await expectViewportGutters(page, selector);
  });
}

test("desktop lesson workbench fits the viewport without document scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/learn/js/wandering-skeleton");
  await page.locator(".workspace").waitFor();
  const dimensions = await page.evaluate(() => ({
    document: document.documentElement.scrollHeight,
    viewport: window.innerHeight,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});

test("desktop lesson keeps its arena and playback controls visible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/learn/js/wandering-skeleton");
  const stage = page.locator(".stage-editor .stage");
  await expectContainedBy(stage, page.locator(".stage-editor .arena-canvas canvas"));
  await expectContainedBy(stage, page.getByRole("group", { name: "Replay controls" }));
  await expect(
    page.getByRole("group", { name: "Replay controls" }).getByRole("button", { name: "Play" }),
  ).toBeInViewport();
  const arena = await page.locator(".lesson .arena-canvas canvas").boundingBox();
  const controls = await page.getByRole("group", { name: "Replay controls" }).boundingBox();
  const editor = await page.locator(".lesson .editor-panel").boundingBox();
  const drawer = await page.locator(".lesson .drawer").boundingBox();
  expect(controls?.x).toBeCloseTo(arena?.x ?? 0, 0);
  expect(controls?.width).toBeCloseTo(arena?.width ?? 0, 0);
  expect(drawer?.x).toBeGreaterThanOrEqual((editor?.x ?? 0) + (editor?.width ?? 0));
  expect(drawer?.width).toBeLessThanOrEqual(224);
  await expect(page.getByRole("link", { name: /^Next lesson:/ })).toBeVisible();
  await page.getByRole("button", { name: "Hints", exact: true }).click();
  const hint = await page.getByRole("button", { name: "Show a hint" }).boundingBox();
  expect(hint?.height).toBeLessThanOrEqual(48);
  expect(hint?.width).toBeLessThanOrEqual(160);
  await expect(page.locator(".lesson .workbench-console > .controls")).toHaveCount(0);
});

test("desktop battle keeps controls with an undistorted arena and gives the editor full height", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto("/battle");
  const stage = page.locator(".pit .stage");
  await expectContainedBy(stage, page.getByRole("button", { name: "Run match" }));
  const canvas = await page.locator(".pit canvas").evaluate((element) => {
    const arena = element as HTMLCanvasElement;
    const box = element.getBoundingClientRect();
    return { intrinsic: arena.width / arena.height, rendered: box.width / box.height };
  });
  expect(Math.abs(canvas.intrinsic - canvas.rendered)).toBeLessThan(0.02);
  const editor = await page.locator(".pit .editor-panel").boundingBox();
  const drawer = await page.locator(".pit .drawer").boundingBox();
  const stageBox = await stage.boundingBox();
  const controls = await page.getByRole("group", { name: "Replay controls" }).boundingBox();
  expect(
    await page.locator(".pit canvas").evaluate((element) => element.clientWidth),
  ).toBeGreaterThanOrEqual(300);
  expect(controls?.height).toBeLessThan(100);
  expect(editor?.width).toBeGreaterThanOrEqual(384);
  expect(drawer?.x).toBeGreaterThanOrEqual((editor?.x ?? 0) + (editor?.width ?? 0));
  expect(drawer?.width).toBeLessThanOrEqual(224);
  expect(drawer?.y).toBeCloseTo(editor?.y ?? 0, 0);
  expect(stageBox?.width).toBeGreaterThan(drawer?.width ?? Number.POSITIVE_INFINITY);
});

test("battle player and controls share one exact-width column", async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto("/battle");
  const arena = await page.locator(".pit .arena-canvas canvas").boundingBox();
  const controls = await page.getByRole("group", { name: "Replay controls" }).boundingBox();
  expect(controls?.x).toBeCloseTo(arena?.x ?? 0, 0);
  expect(controls?.width).toBeCloseTo(arena?.width ?? 0, 0);
  await expect(page.getByRole("button", { name: "Run match" })).toBeVisible();
  await expect(page.locator(".pit .stage > .controls")).toHaveCount(0);
});

test("battle drawer changes never resize or move the editor", async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto("/battle");
  const editor = page.locator(".pit .editor-panel");
  const before = await editor.boundingBox();
  for (const name of ["Problems", "Player API", "Ranked", "Results"]) {
    await page.getByRole("button", { name }).click();
    expect(await editor.boundingBox()).toEqual(before);
  }
});

test("battle drawers stay in the details rail without moving or covering the player", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto("/battle");
  const stage = page.locator(".pit .stage");
  const before = await stage.boundingBox();
  await page.getByRole("button", { name: "Player API" }).click();
  const after = await stage.boundingBox();
  const drawer = page.locator(".pit #workbench-details");
  const pane = page.locator(".pit .drawer-pane:not([hidden])");
  expect(after).toEqual(before);
  await expect(pane).toHaveCSS("overflow-y", "auto");
  expect(await pane.evaluate((element) => element.clientHeight)).toBeGreaterThanOrEqual(80);
  await expectContainedBy(drawer, page.getByRole("heading", { name: "What decide receives" }));
});

test("battle player controls contain no account prompt", async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto("/battle");
  await expect(
    page.getByRole("group", { name: "Replay controls" }).getByRole("button"),
  ).toHaveCount(4);
  await expect(page.getByRole("group", { name: "Replay controls" })).not.toContainText("Sign in");
});

test("running a match preserves the player and sends the turn log to Results", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/battle");
  const canvas = page.locator(".pit canvas");
  const before = await canvas.boundingBox();
  await page.getByRole("button", { name: "Run match" }).click();
  await expect(page.getByRole("heading", { name: "Result" })).toBeVisible();
  expect(await canvas.boundingBox()).toEqual(before);
  const controls = page.getByRole("group", { name: "Replay controls" });
  await expectContainedBy(controls, page.getByRole("button", { name: "Next turn" }));
  await page.getByRole("button", { name: "Restart" }).click();
  await page.getByRole("button", { name: "Next turn" }).click();
  await expect(page.getByRole("button", { name: "Previous turn" })).toBeEnabled();
  await expect(page.locator(".pit .drawer-pane:not([hidden]) .event-log")).toBeVisible();
});

test("footer preferences open upward inside the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto("/");
  await page.getByText("Preferences", { exact: true }).click();
  const summary = await page.locator(".preferences-menu > summary").boundingBox();
  const panel = await page.locator(".preferences-panel").boundingBox();
  expect(panel?.y).toBeLessThan(summary?.y ?? 0);
  expect(panel?.y).toBeGreaterThanOrEqual(0);
  await page.locator("summary[aria-label^='Motion:']").click();
  const options = await page.getByRole("listbox", { name: "Motion" }).boundingBox();
  expect(options?.y).toBeGreaterThanOrEqual(0);
  expect((options?.y ?? 0) + (options?.height ?? 0)).toBeLessThanOrEqual(800);
});

test("desktop track keeps its footer visible while lessons scroll internally", async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 800 });
  await page.goto("/learn/js");
  await expect(page.locator(".track-footer")).toBeInViewport();
  await expect(page.locator(".lesson-list > ol")).toHaveCSS("overflow-y", "auto");
  await expectContainedBy(page.locator(".course-header"), page.locator(".back-to-tracks"));
});

for (const [name, route, selector] of [
  ["home", "/", ".landing"],
  ["learning catalogue", "/learn", ".track-selector"],
  ["track detail", "/learn/js", ".lesson-list"],
  ["battle", "/battle", ".pit"],
  ["monster lab", "/monsters", ".monster-lab"],
  ["gallery", "/gallery", ".gallery"],
  ["leaderboard", "/leaderboard", ".leaderboard"],
] as const) {
  test(`${name} avoids unnecessary desktop document scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 1470, height: 800 });
    await page.goto(route);
    await page.locator(selector).waitFor();
    await expectDocumentFitsViewport(page);
  });
}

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

async function expectViewportGutters(page: Page, selector: string): Promise<void> {
  const box = await page.locator(selector).boundingBox();
  expect(box?.x).toBeGreaterThanOrEqual(16);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(1424);
}

async function expectDocumentFitsViewport(page: Page): Promise<void> {
  const scrollable = await page.evaluate(() => {
    const documentStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const overflowVisible =
      documentStyle.overflowY !== "hidden" && bodyStyle.overflowY !== "hidden";
    return overflowVisible && document.documentElement.scrollHeight > window.innerHeight;
  });
  expect(scrollable).toBe(false);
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
