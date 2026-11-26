import { expect, type Locator, type Page, test } from "@playwright/test";

const FLOOR = [34, 28, 51];
const CRYPT_CELL = 72;
const CRYPT_LEFT = 24;
const CRYPT_TOP = 60;
const OCCUPIED = 0.3;
const EMPTY = 0.05;
const INSTANT = { timeout: 150 };
const SETTLED = { timeout: 2_000 };

function occupiedShare(page: Page, column: number, row: number): Promise<number> {
  const region = {
    left: CRYPT_LEFT + column * CRYPT_CELL + CRYPT_CELL * 0.3,
    top: CRYPT_TOP + row * CRYPT_CELL + CRYPT_CELL * 0.3,
    size: CRYPT_CELL * 0.4,
    floor: FLOOR,
  };
  return page.locator("canvas").evaluate((canvas: HTMLCanvasElement, area) => {
    const pixels =
      canvas.getContext("2d")?.getImageData(area.left, area.top, area.size, area.size).data ?? [];
    let occupied = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      const isFloor = [0, 1, 2].every(
        (channel) => Math.abs((pixels[index + channel] ?? 0) - (area.floor[channel] ?? 0)) <= 3,
      );
      occupied += isFloor ? 0 : 1;
    }
    return occupied / (pixels.length / 4);
  }, region);
}

async function runLessonOne(page: Page, { autoplays }: { readonly autoplays: boolean }) {
  await page.goto("/learn/js/wandering-skeleton");
  await runLoadedLesson(page, autoplays);
}

async function runLoadedLesson(page: Page, autoplays: boolean) {
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("The crypt: Stepped on a trap.").first()).toBeVisible({
    timeout: 30_000,
  });
  if (autoplays) {
    await page.getByRole("button", { name: "Pause" }).click();
  }
  await page.getByRole("button", { name: "Restart" }).click();
  await expect.poll(() => occupiedShare(page, 0, 0), SETTLED).toBeGreaterThan(OCCUPIED);
  await expect.poll(() => occupiedShare(page, 1, 0), SETTLED).toBeLessThan(EMPTY);
}

test.describe("with the operating system asking for reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("a step lands immediately, with no animation in between", async ({ page }) => {
    await runLessonOne(page, { autoplays: false });
    await page.getByRole("button", { name: "Next turn" }).click();
    await expect.poll(() => occupiedShare(page, 1, 0), INSTANT).toBeGreaterThan(OCCUPIED);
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
    await runLessonOne(page, { autoplays: true });
    await page.getByRole("button", { name: "Next turn" }).click();
    expect(await occupiedShare(page, 1, 0)).toBeLessThan(EMPTY);
    await expect.poll(() => occupiedShare(page, 1, 0), SETTLED).toBeGreaterThan(OCCUPIED);
  });

  test("the in-app setting can still reduce motion", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Preferences").click();
    await page.getByRole("combobox", { name: "Motion" }).selectOption("reduced");
    await page.getByRole("link", { name: "Start learning" }).click();
    await runLoadedLesson(page, false);
    await page.getByRole("button", { name: "Next turn" }).click();
    await expect.poll(() => occupiedShare(page, 1, 0), INSTANT).toBeGreaterThan(OCCUPIED);
  });
});

test("the lesson can be played from the keyboard alone", async ({ page }) => {
  await page.goto("/learn/js/wandering-skeleton");
  const editor = page.getByRole("textbox", { name: "Strategy code" });
  await editor.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Run" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("The crypt: Stepped on a trap.").first()).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "Next turn" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/^Turn 1 of \d+$/)).toBeVisible();
});

test("a keyboard user can skip straight to the page content", async ({ page }) => {
  await page.goto("/learn/js");
  await expect(page.getByRole("heading", { level: 1, name: "JavaScript" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /Tracks/ })).toBeFocused();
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

test("a wide screen puts the goal on top, the arena beside the code, then the controls", async ({
  page,
}) => {
  await page.goto("/learn/js/wandering-skeleton");
  const arena = page.getByRole("region", { name: "Lesson arena" });
  const code = page.getByRole("region", { name: "Your strategy" });
  const goal = await topOf(page, page.getByRole("region", { name: "Goal" }));
  expect(goal).toBeLessThan(await topOf(page, arena));
  expect(await leftOf(arena)).toBeLessThan(await leftOf(code));
  expect(await topOf(page, page.getByRole("group", { name: "Run controls" }))).toBeGreaterThan(
    await topOf(page, code),
  );
  const goalBox = await page.getByRole("region", { name: "Goal" }).boundingBox();
  const sideBox = await page.getByRole("navigation", { name: "Lessons" }).boundingBox();
  expect(goalBox?.x).toBe(sideBox?.x);
  expect(goalBox?.width).toBe(((await page.viewportSize())?.width ?? 40) - 40);
});

test("the details below the controls show one tab at a time", async ({ page }) => {
  await page.goto("/learn/js/wandering-skeleton");
  const reference = page.getByText(/^Each turn the arena calls decide\(state\) once/);
  await expect(page.getByText("Run your strategy to see the results here.")).toBeVisible();
  await expect(page.getByText("No problems found.")).toBeHidden();
  await expect(reference).toBeHidden();
  await page.getByRole("button", { name: "Player API" }).click();
  await expect(reference).toBeVisible();
});

test("a narrow screen stacks the goal, the arena, the code and the controls", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/learn/js/wandering-skeleton");
  const tops = await Promise.all(
    [
      page.getByRole("region", { name: "Goal" }),
      page.getByRole("region", { name: "Lesson arena" }),
      page.getByRole("region", { name: "Your strategy" }),
    ].map((region) => topOf(page, region)),
  );
  expect(tops).toEqual([...tops].sort((first, second) => first - second));
  await expect(page.getByRole("navigation", { name: "Lessons" })).toHaveCount(0);
});

test("a narrow screen keeps the run controls in reach while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await page.goto("/learn/js/wandering-skeleton");
  await expect(page.getByRole("button", { name: "Run" })).toBeInViewport();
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
  const codeBox = await code.boundingBox();
  const controlsBox = await page.locator(".controls").boundingBox();
  expect(controlsBox?.y).toBeGreaterThanOrEqual((codeBox?.y ?? 0) + (codeBox?.height ?? 0));
  await page.getByRole("tab", { name: "Details" }).click();
  await expect(page.getByText("Run your strategy to see the results here.")).toBeVisible();
});

test("a phone keeps the compact goal and primary run action in its opening view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/js/wandering-skeleton");
  const goal = await page.getByRole("region", { name: "Goal" }).boundingBox();
  expect(goal?.height).toBeLessThanOrEqual(170);
  await expect(page.getByRole("button", { name: "Run" })).toBeInViewport();
});

test("a phone places lesson navigation between its arena and run action", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/js/wandering-skeleton");
  const arena = await topOf(page, page.getByRole("region", { name: "Lesson arena" }));
  const navigation = await topOf(page, page.getByRole("navigation", { name: "Lesson steps" }));
  const controls = await topOf(page, page.getByRole("group", { name: "Run controls" }));
  expect(navigation).toBeGreaterThan(arena);
  expect(navigation).toBeLessThan(controls);
});

test("a phone shows real opponents and the Battle action in its opening view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/battle");
  await expect(page.getByRole("radio", { name: /Hungry Chaser/ })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Run match" })).toBeInViewport();
});
