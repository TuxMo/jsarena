import { expect, type Page, test } from "@playwright/test";

const RUN = { timeout: 30_000 };

const SOLVED_LINE = 'return cell === "floor" || cell === "exit";';

test.describe
  .serial("a new player's first session", () => {
    let page: Page;
    let monsterLook: string | null;

    test.beforeAll(async ({ browser }) => {
      page = await browser.newPage();
    });

    test.afterAll(async () => {
      await page.close();
    });

    test("starts from the landing page and opens the first lesson", async () => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Conquer the parts of JavaScript that scare you.",
      );
      await page.getByRole("link", { name: "Start learning" }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: "The Wandering Skeleton" }),
      ).toBeVisible();
      monsterLook = await page
        .getByRole("img", { name: /^Your monster: / })
        .getAttribute("aria-label");
      await expect(page.locator("canvas")).toHaveCount(1);
      await expect(page.getByRole("figure", { name: "Arena, round 0" })).toBeVisible();
    });

    test("runs the broken strategy and watches it fail", async () => {
      await page.getByRole("button", { name: "Play", exact: true }).click();
      await expect(page.getByText("The crypt: Stepped on a trap.").first()).toBeVisible(RUN);
      await expect(page.locator("canvas")).toHaveCount(1);
      await page.getByRole("button", { name: "Next turn" }).click();
      await expect(page.getByRole("list", { name: "Turn log" })).toContainText("You moved east");
    });

    test("fixes it with the escalating hints", async () => {
      await page.getByRole("button", { name: "Hints", exact: true }).click();
      for (const _hint of [1, 2, 3]) {
        void _hint;
        await page.getByRole("button", { name: "Show a hint" }).click();
      }
      await page.getByRole("button", { name: "Reveal the solution" }).click();
      await page.getByRole("button", { name: "Replace my code" }).click();
      await page.getByRole("button", { name: "Play", exact: true }).click();
      await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible(RUN);
    });

    test("carries the strategy and monster into battle", async () => {
      await page.getByRole("button", { name: "Try in Battle" }).first().click();
      await expect(page.getByRole("heading", { level: 1, name: "Monster Pit" })).toBeVisible();
      await expect(page).toHaveURL(/\/battle\?draft=[0-9a-f-]+&from=wandering-skeleton$/);
      await expect(
        page.getByText(/Your strategy from The Wandering Skeleton came along/),
      ).toBeVisible();
      await expect(page.getByRole("img", { name: /^Your monster: / })).toHaveAttribute(
        "aria-label",
        monsterLook ?? "",
      );
      await expect(page.getByRole("textbox", { name: "Strategy code" })).toContainText(SOLVED_LINE);
    });

    test("fights a built-in opponent and replays the result", async () => {
      await page.getByRole("button", { name: "Run match" }).click();
      await expect(page.getByRole("heading", { name: "Result", exact: true })).toBeVisible(RUN);
      await expect(page.getByText("Local result. Not verified by a server.")).toBeVisible();
      await expect(page.getByText(/^Rounds played: \d+$/)).toBeVisible();
      await page.getByRole("button", { name: "Restart" }).click();
      await expect(page.getByRole("button", { name: "Previous turn" })).toBeDisabled();
      await page.getByRole("button", { name: "Next turn" }).click();
      await expect(page.getByRole("button", { name: "Previous turn" })).toBeEnabled();
      await page.locator("summary[aria-label^='Speed:']").click();
      await page.getByRole("option", { name: "4×" }).click();
      await page.getByRole("button", { name: "Play", exact: true }).click();
      await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    });

    test("finds the lesson marked completed with the player's own code", async () => {
      await page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name: "Learn" })
        .click();
      await page.getByRole("link", { name: "Continue JavaScript" }).click();
      await expect(
        page.getByRole("link", { name: /The Wandering Skeleton.*Completed/ }),
      ).toBeVisible();
      await page.getByRole("link", { name: /The Wandering Skeleton/ }).click();
      await expect(page.getByRole("textbox", { name: "Strategy code" })).toContainText(SOLVED_LINE);
    });
  });

test("every built-in opponent can be fought", async ({ page }) => {
  await page.goto("/battle");
  for (const name of ["The Lantern Patrol", "The Hungry Chaser", "The Wary Survivor"]) {
    await page.getByRole("radio", { name: new RegExp(name) }).check();
    await page.getByRole("button", { name: "Run match" }).click();
    await expect(page.getByRole("heading", { name: "Result", exact: true })).toBeVisible(RUN);
    await expect(page.getByRole("button", { name: "Pause" })).toBeEnabled(RUN);
  }
});
