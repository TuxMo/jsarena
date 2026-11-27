import { expect, test } from "@playwright/test";
import { recordApiCalls, typeAtEnd } from "./harness/play";
import { SIGN_IN_BUTTON, signIn } from "./harness/players";

const PUBLIC_CALLS = [
  /^GET \/api\/auth\/get-session$/,
  /^GET \/api\/gallery/,
  /^GET \/api\/leaderboard/,
];

test("playing without an account makes no request that needs a session", async ({ page }) => {
  const calls = recordApiCalls(page);
  await page.goto("/learn/algo/blind-hunter");
  await typeAtEnd(page, "// anonymous edit");
  await page.goto("/battle");
  await page.getByRole("button", { name: "Run" }).first().click();
  await page.goto("/gallery");
  await page.goto("/leaderboard");
  await expect(page.getByRole("heading", { level: 1, name: "Arena Leaderboard" })).toBeVisible();
  expect(calls.filter((call) => !PUBLIC_CALLS.some((allowed) => allowed.test(call)))).toEqual([]);
});

test("signed-out screens offer sign-in in place of cloud, publish, and ranked actions", async ({
  page,
}) => {
  await page.goto("/battle");
  await expect(page.getByText("Sign in to publish your monster.")).toBeVisible();
  await page.getByRole("button", { name: "Ranked", exact: true }).click();
  await expect(page.getByText("Sign in to play ranked battles.")).toBeVisible();
});
test("the landing page offers sign-in, navigation, and both modes", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: SIGN_IN_BUTTON })).toBeVisible();
  await expect(page.getByRole("navigation").getByRole("link", { name: "Learn" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Enter the pit" })).toBeVisible();
});
test("signed-in controls appear in the header after sign-in loads them", async ({ page }) => {
  await page.goto("/");
  await signIn(page);
  await expect(page.getByRole("button", { name: "Delete my account" })).toBeVisible();
});
test("account state never changes the desktop shell height", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toHaveCSS("height", "64px");
  await signIn(page);
  await expect(page.getByRole("banner")).toHaveCSS("height", "64px");
});
test("the phone shell keeps the exact compact height", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("banner")).toHaveCSS("height", "48px");
});
