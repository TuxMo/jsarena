import { expect, type Page, test } from "@playwright/test";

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
  await page.goto("/learn/wandering-skeleton");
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
    await page.getByRole("combobox", { name: "Motion" }).selectOption("reduced");
    await runLessonOne(page, { autoplays: false });
    await page.getByRole("button", { name: "Next turn" }).click();
    await expect.poll(() => occupiedShare(page, 1, 0), INSTANT).toBeGreaterThan(OCCUPIED);
  });
});

test("the lesson can be played from the keyboard alone", async ({ page }) => {
  await page.goto("/learn/wandering-skeleton");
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
  await page.goto("/learn");
  await expect(page.getByRole("heading", { level: 1, name: "Haunted Runtime" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /The Wandering Skeleton/ })).toBeFocused();
});

test("focus is always visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Start debugging" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("A");
  const outline = await page.evaluate(
    () => getComputedStyle(document.activeElement as Element).outlineStyle,
  );
  expect(outline).toBe("solid");
});

test("the code editor shows a focus ring that is not clipped", async ({ page }) => {
  await page.goto("/learn/wandering-skeleton");
  await page.getByRole("textbox", { name: "Strategy code" }).focus();
  const ring = await page.locator(".code-editor").evaluate((editor) => {
    const style = getComputedStyle(editor);
    return { outline: style.outlineStyle, width: style.outlineWidth };
  });
  expect(ring).toEqual({ outline: "solid", width: "3px" });
});

test("a narrow screen shows the arena and the code one at a time", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/learn/wandering-skeleton");
  await expect(page.getByRole("textbox", { name: "Strategy code" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Lesson arena" })).toBeHidden();
  await page.getByRole("button", { name: "Arena" }).click();
  await expect(page.getByRole("region", { name: "Lesson arena" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Strategy code" })).toBeHidden();
});
