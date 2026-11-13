import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const STANDARDS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const RUN = { timeout: 30_000 };

async function scan(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(STANDARDS).analyze();
  const findings = violations.map(
    ({ id, impact, help, nodes }) =>
      `${where}: ${id} (${impact}) ${help}: ${nodes.map((node) => node.target.join(" ")).join(" | ")}`,
  );
  expect(findings).toEqual([]);
}

async function runLesson(page: Page, lesson: string) {
  await page.goto(`/learn/${lesson}`);
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText(/^Passed \d+ of \d+ checks\.$/)).toBeVisible(RUN);
}

test.describe("automated accessibility scan", () => {
  test("the scan itself fails on a page with only a minor problem", async ({ page }) => {
    await page.setContent(
      '<!doctype html><html lang="en"><head><title>Flawed</title></head><body><main><h1></h1><p>text</p></main></body></html>',
    );
    await expect(scan(page, "flawed page")).rejects.toThrow(/empty-heading/);
  });

  test("the landing page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await scan(page, "landing");
  });

  test("the lesson list", async ({ page }) => {
    await page.goto("/learn");
    await expect(page.getByRole("heading", { level: 1, name: "Haunted Runtime" })).toBeVisible();
    await scan(page, "lesson list");
  });

  test("a lesson before it is run", async ({ page }) => {
    await page.goto("/learn/wandering-skeleton");
    await expect(page.getByRole("textbox", { name: "Strategy code" })).toBeVisible();
    await scan(page, "lesson before run");
  });

  test("a lesson after a run, with the arena, results, and turn log", async ({ page }) => {
    await runLesson(page, "wandering-skeleton");
    await page.getByRole("button", { name: "Next turn" }).click();
    await scan(page, "lesson after run");
  });

  test("a lesson whose strategy ran out of time, with the error panel", async ({ page }) => {
    await runLesson(page, "endless-patrol");
    await expect(page.getByRole("alert")).toBeVisible();
    await scan(page, "lesson with error panel");
  });

  test("a lesson with hints shown and the replace-code question open", async ({ page }) => {
    await page.goto("/learn/wandering-skeleton");
    await page.getByRole("button", { name: "Hints", exact: true }).click();
    await page.getByRole("button", { name: "Show a hint" }).click();
    await page.getByRole("button", { name: "Show a hint" }).click();
    await page.getByRole("button", { name: "Show a hint" }).click();
    await page.getByRole("button", { name: "Reveal the solution" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await scan(page, "lesson with dialog");
  });

  test("the Player API panel when it is open", async ({ page }) => {
    await page.goto("/learn/wandering-skeleton");
    await page.getByRole("button", { name: "Player API" }).click();
    await expect(page.getByRole("heading", { name: "What decide receives" })).toBeVisible();
    await scan(page, "player api panel");
  });

  test("the Monster Pit before a match", async ({ page }) => {
    await page.goto("/battle");
    await expect(page.getByRole("heading", { level: 1, name: "Monster Pit" })).toBeVisible();
    await scan(page, "battle before match");
  });

  test("the Monster Pit with the appearance options open", async ({ page }) => {
    await page.goto("/battle");
    await page.getByRole("button", { name: "Change look" }).click();
    await expect(page.getByRole("dialog", { name: "Your monster" })).toBeVisible();
    await scan(page, "battle appearance dialog");
  });

  test("the Monster Pit after a match, with the result and replay", async ({ page }) => {
    await page.goto("/battle");
    await page.getByRole("button", { name: "Run match" }).click();
    await expect(page.getByRole("heading", { name: "Result" })).toBeVisible(RUN);
    await page.getByRole("button", { name: "Next turn" }).click();
    await scan(page, "battle after match");
  });

  test("the monster gallery", async ({ page }) => {
    await page.goto("/monsters");
    await expect(page.getByRole("heading", { level: 1, name: "Monster gallery" })).toBeVisible();
    await scan(page, "gallery");
  });

  test("a page that does not exist", async ({ page }) => {
    await page.goto("/nowhere");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await scan(page, "not found");
  });

  test.describe("on a phone-sized screen", () => {
    test.use({ viewport: { width: 375, height: 800 } });

    test("a lesson after a run, with the lesson list open", async ({ page }) => {
      await runLesson(page, "wandering-skeleton");
      await expect(page.getByRole("region", { name: "Lesson arena" })).toBeVisible();
      await scan(page, "narrow lesson");
      await page.getByRole("button", { name: "Lessons", exact: true }).click();
      await expect(page.getByRole("navigation", { name: "Lessons" })).toBeVisible();
      await scan(page, "narrow lesson list");
    });

    test("the Monster Pit with the opponent list open", async ({ page }) => {
      await page.goto("/battle");
      await page.getByRole("button", { name: /^Opponent:/ }).click();
      await expect(page.getByRole("dialog", { name: "Opponent" })).toBeVisible();
      await scan(page, "narrow opponent list");
    });
  });
});
