import { expect, test } from "@playwright/test";

test("an endless loop freezes only the monster, explains itself, and the page keeps working", async ({
  page,
}) => {
  await page.goto("/learn/algo/endless-patrol");
  await page.getByRole("button", { name: "Play", exact: true }).click();

  const alert = page.getByRole("alert");
  await expect(alert).toContainText("The strategy ran out of time", { timeout: 30_000 });
  await expect(alert).toContainText("Only the monster froze");
  await expect(alert).toContainText("Look for a loop whose condition never becomes false");

  await page.getByRole("button", { name: "Hints", exact: true }).click();
  const started = Date.now();
  await page.getByRole("button", { name: "Show a hint" }).click();
  await expect(
    page.getByText(/The patrol freezes on the turn where east is blocked/),
  ).toBeVisible();
  expect(Date.now() - started).toBeLessThan(1_000);
});

test("Stop ends a run within a second and leaves the code untouched", async ({ page }) => {
  let releaseWorker: () => void = () => undefined;
  const workerHeld = new Promise<void>((resolve) => {
    releaseWorker = resolve;
  });
  let intercepted = false;
  await page.context().route(/\/assets\/worker-.*\.js$/, async (route) => {
    intercepted = true;
    await workerHeld;
    await route.abort();
  });
  try {
    await page.goto("/battle");
    const editor = page.getByRole("textbox", { name: "Strategy code" });
    await expect(editor).toContainText("function decide(state)");
    await editor.locator(".cm-line").last().click();
    await page.keyboard.press("End");
    await page.keyboard.type("\n// keep editing safe");
    const code = await editor.textContent();

    await page.getByRole("button", { name: "Run match" }).click();
    await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
    const started = Date.now();
    await page.getByRole("button", { name: "Stop" }).click();
    await expect(page.getByRole("main").getByRole("status")).toHaveText(
      "Stopped. Your code is unchanged.",
    );
    expect(Date.now() - started).toBeLessThan(1_000);
    await expect(editor).toHaveText(code ?? "");
    expect(intercepted).toBe(true);
  } finally {
    releaseWorker();
    await page.context().unrouteAll({ behavior: "ignoreErrors" });
  }
});

test("a top-level endless loop is reported as a timeout, then a fixed strategy runs normally", async ({
  page,
}) => {
  await page.goto("/battle");
  const editor = page.getByRole("textbox", { name: "Strategy code" });
  await editor.focus();
  await page.keyboard.press("Home");
  await page.keyboard.type("while (true) {}\n");
  await page.getByRole("button", { name: "Run match" }).click();
  await expect(page.getByRole("alert")).toContainText("The strategy ran out of time", {
    timeout: 30_000,
  });

  await editor.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("Shift+End");
  await page.keyboard.press("Delete");
  await page.getByRole("button", { name: "Run match" }).click();
  await expect(page.getByRole("heading", { name: "Result" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("alert")).toHaveCount(0);
});
