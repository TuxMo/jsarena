import { expect, type Locator, type Page, test } from "@playwright/test";

const CRYPT_REAR_LEFT = 96;
const CRYPT_REAR_WIDTH = 288;
const CRYPT_ACTOR_TOP = 112;
const CRYPT_COLUMNS = 6;
const ACTOR_SAMPLE_LEFT = 18;
const ACTOR_SAMPLE_SIZE = 36;
const MOVED = 0.08;
const STILL = 0.02;
const INSTANT = { timeout: 500 };
const SETTLED = { timeout: 2_000 };

function cellSample(page: Page, column: number): Promise<number[]> {
  const center = CRYPT_REAR_LEFT + (CRYPT_REAR_WIDTH * (column + 0.5)) / CRYPT_COLUMNS;
  const region = {
    left: center - ACTOR_SAMPLE_LEFT,
    top: CRYPT_ACTOR_TOP,
    size: ACTOR_SAMPLE_SIZE,
  };
  return page.locator("canvas").evaluate((canvas: HTMLCanvasElement, area) => {
    const context = canvas.getContext("2d");
    return Array.from(context?.getImageData(area.left, area.top, area.size, area.size).data ?? []);
  }, region);
}

function changedShare(before: number[], after: number[]): number {
  const changed = before.filter(
    (value, index) => Math.abs(value - (after[index] ?? 0)) > 15,
  ).length;
  return changed / before.length;
}

async function runLessonOne(page: Page, { autoplays }: { readonly autoplays: boolean }) {
  await page.goto("/learn/js/wandering-skeleton");
  return runLoadedLesson(page, autoplays);
}

async function runLoadedLesson(page: Page, autoplays: boolean) {
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByText("The crypt: Stepped on a trap.").first()).toBeVisible({
    timeout: 30_000,
  });
  if (autoplays) {
    await page.getByRole("button", { name: "Pause" }).click();
  }
  await page.getByRole("button", { name: "Restart" }).click();
  return cellSample(page, 1);
}

test.describe("with the operating system asking for reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("a step lands immediately, with no animation in between", async ({ page }) => {
    const empty = await runLessonOne(page, { autoplays: false });
    await page.getByRole("button", { name: "Next turn" }).click();
    await expect
      .poll(async () => changedShare(empty, await cellSample(page, 1)), INSTANT)
      .toBeGreaterThan(MOVED);
  });

  test("the log still tells the whole story in text", async ({ page }) => {
    await runLessonOne(page, { autoplays: false });
    await page.getByRole("button", { name: "Next turn" }).click();
    await expect(page.getByRole("list", { name: "Turn log" })).toContainText(
      "You moved east to (1, 0).",
    );
  });
});

test.describe("with full motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("a step glides between cells before it lands", async ({ page }) => {
    const empty = await runLessonOne(page, { autoplays: true });
    await page.getByRole("button", { name: "Next turn" }).click();
    expect(changedShare(empty, await cellSample(page, 1))).toBeLessThan(STILL);
    await expect
      .poll(async () => changedShare(empty, await cellSample(page, 1)), SETTLED)
      .toBeGreaterThan(MOVED);
  });

  test("the in-app setting can still reduce motion", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Preferences").click();
    await page.locator("summary[aria-label^='Motion:']").click();
    await page.getByRole("option", { name: "Reduced" }).click();
    await page.getByRole("link", { name: "Start learning" }).click();
    const empty = await runLoadedLesson(page, false);
    await page.getByRole("button", { name: "Next turn" }).click();
    await expect
      .poll(async () => changedShare(empty, await cellSample(page, 1)), INSTANT)
      .toBeGreaterThan(MOVED);
  });
});

test("the lesson can be played from the keyboard alone", async ({ page }) => {
  await page.goto("/learn/js/wandering-skeleton");
  const run = page.getByRole("button", { name: "Play", exact: true });
  await run.focus();
  await expect(run).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("The crypt: Stepped on a trap.").first()).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "Next turn" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Previous turn" })).toBeEnabled();
});

test("a keyboard user can skip straight to the page content", async ({ page }) => {
  await page.goto("/learn/js");
  await expect(page.getByRole("heading", { level: 1, name: "JavaScript" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator(".back-to-tracks")).toBeFocused();
});

test("focus is always visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Start learning" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("A");
  const outline = await page.evaluate(
    () => getComputedStyle(document.activeElement as Element).outlineStyle,
  );
  expect(outline).toBe("solid");
});

test("the code editor shows a focus ring that is not clipped", async ({ page }) => {
  await page.goto("/learn/js/wandering-skeleton");
  await page.getByRole("textbox", { name: "Strategy code" }).focus();
  const ring = await page.locator(".code-editor").evaluate((editor) => {
    const style = getComputedStyle(editor);
    return { outline: style.outlineStyle, width: style.outlineWidth };
  });
  expect(ring).toEqual({ outline: "solid", width: "3px" });
});

async function topOf(page: Page, locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return (box as { readonly y: number }).y + (await page.evaluate(() => window.scrollY));
}

async function leftOf(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return (box as { readonly x: number }).x;
}

test("a wide screen keeps the opened lesson rail beside the arena, code, and details", async ({
  page,
}) => {
  await page.goto("/learn/js/wandering-skeleton");
  await expect(page.getByRole("navigation", { name: "Lessons" })).toBeHidden();
  await page.getByRole("button", { name: "Lessons" }).click();
  const arena = page.getByRole("region", { name: "Lesson arena" });
  const code = page.getByRole("region", { name: "Your strategy" });
  const goal = await topOf(page, page.getByRole("region", { name: "Goal" }));
  expect(goal).toBeLessThan(await topOf(page, arena));
  expect(await leftOf(arena)).toBeLessThan(await leftOf(code));
  expect(await topOf(page, page.getByRole("group", { name: "Replay controls" }))).toBeGreaterThan(
    await topOf(page, code),
  );
  const goalBox = await page.getByRole("region", { name: "Goal" }).boundingBox();
  const sideBox = await page.getByRole("navigation", { name: "Lessons" }).boundingBox();
  const arenaBox = await arena.boundingBox();
  const codeBox = await code.boundingBox();
  const detailsBox = await page.locator("#workbench-details").boundingBox();
  expect(goalBox?.x).toBe(sideBox?.x);
  expect(arenaBox?.x).toBeGreaterThan(sideBox?.x ?? 0);
  expect(detailsBox?.x).toBeGreaterThan(codeBox?.x ?? 0);
  expect((detailsBox?.x ?? 0) + (detailsBox?.width ?? 0)).toBe(
    (goalBox?.x ?? 0) + (goalBox?.width ?? 0),
  );
  expect(await leftOf(page.getByRole("button", { name: "Try in Battle" }))).toBeGreaterThan(
    await leftOf(page.getByRole("button", { name: "Play", exact: true })),
  );
  expect(goalBox?.width).toBe(((await page.viewportSize())?.width ?? 40) - 40);
});

test("the details below the controls show one tab at a time", async ({ page }) => {
  await page.goto("/learn/js/wandering-skeleton");
  const reference = page.getByText(/^Each turn the arena calls decide\(state\) once/);
  await expect(page.getByText("Press Play to see the results here.")).toBeVisible();
  await expect(page.getByText("No problems found.")).toBeHidden();
  await expect(reference).toBeHidden();
  await page.getByRole("button", { name: "Player API" }).click();
  await expect(reference).toBeVisible();
});

test("the wide battle strategy header keeps transfer controls in one compact row", async ({
  page,
}) => {
  await page.goto("/battle");
  const header = await page.locator(".editor-panel .panel-head").boundingBox();
  expect(header?.height).toBeLessThanOrEqual(120);
});

test("a completed run reveals its replay controls without a nested scroll", async ({ page }) => {
  await page.goto("/learn/js/wandering-skeleton");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByText("The crypt: Stepped on a trap.").first()).toBeVisible();
  const stage = await page.getByRole("region", { name: "Lesson arena" }).boundingBox();
  const controls = await page.getByRole("group", { name: "Replay controls" }).boundingBox();
  expect((controls?.y ?? 1) + (controls?.height ?? 1)).toBeLessThanOrEqual(
    (stage?.y ?? 0) + (stage?.height ?? 0),
  );
});

test("a tablet puts the arena beside the code and keeps the controls below", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/learn/js/wandering-skeleton");
  const arena = page.getByRole("region", { name: "Lesson arena" });
  const code = page.getByRole("region", { name: "Your strategy" });
  expect(await leftOf(arena)).toBeLessThan(await leftOf(code));
  expect(await topOf(page, page.getByRole("group", { name: "Replay controls" }))).toBeGreaterThan(
    Math.max(await topOf(page, arena), await topOf(page, code)),
  );
  await expect(page.getByRole("navigation", { name: "Lessons" })).toHaveCount(0);
});

test("a narrow screen keeps the run controls in reach while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await page.goto("/learn/js/wandering-skeleton");
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeInViewport();
});

test("a phone switches explicitly between arena, code and details", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/js/wandering-skeleton");
  const arena = page.getByRole("region", { name: "Lesson arena" });
  const code = page.getByRole("region", { name: "Your strategy" });
  await expect(arena).toBeVisible();
  await expect(page.locator(".mobile-stage-toolbar")).toBeVisible();
  await expect(code).toBeHidden();
  const widths = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    arena: document.querySelector("canvas")?.getBoundingClientRect().width,
  }));
  expect(widths.document).toBe(widths.viewport);
  expect(widths.arena).toBeGreaterThan(300);
  await page.getByRole("tab", { name: "Code" }).click();
  await expect(arena).toBeHidden();
  await expect(page.locator(".mobile-stage-toolbar")).toBeHidden();
  await expect(code).toBeVisible();
  await expect(page.locator(".lesson .controls")).toHaveCount(0);
  await page.getByRole("tab", { name: "Arena" }).click();
  await expect(page.getByRole("group", { name: "Replay controls" })).toBeVisible();
  await page.getByRole("tab", { name: "Details" }).click();
  await expect(page.getByText("Press Play to see the results here.")).toBeVisible();
});

test("a phone keeps the compact goal and primary run action in its opening view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/js/wandering-skeleton");
  const goal = await page.getByRole("region", { name: "Goal" }).boundingBox();
  expect(goal?.height).toBeLessThanOrEqual(170);
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeInViewport();
});

test("a phone keeps replay controls directly below the arena before lesson navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/js/wandering-skeleton");
  const arena = await topOf(page, page.getByRole("region", { name: "Lesson arena" }));
  const navigation = await topOf(page, page.getByRole("navigation", { name: "Lesson steps" }));
  const controls = await topOf(page, page.getByRole("group", { name: "Replay controls" }));
  expect(controls).toBeGreaterThan(arena);
  expect(navigation).toBeGreaterThan(controls);
});

test("a phone shows real opponents and the Battle action in its opening view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/battle");
  await expect(page.getByRole("radio", { name: /Hungry Chaser/ })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Run match" })).toBeInViewport();
});
