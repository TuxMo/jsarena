import { expect, test } from "@playwright/test";
import { claimHandle, openPlayer, savedRecords, signInAt, typeAtEnd } from "./harness/play";
import { chooseGoogleAccount, signIn, uniqueName } from "./harness/players";

test("signing in returns to the same page and signing out keeps the browser as it was", async ({
  page,
  context,
  baseURL,
}) => {
  await chooseGoogleAccount(context, uniqueName("subject"), baseURL as string);
  await page.goto("/learn/algo/blind-hunter");
  await typeAtEnd(page, "// kept through sign-in");
  await expect.poll(() => savedRecords(page)).toContain("// kept through sign-in");
  await signIn(page);
  await expect(page).toHaveURL(/\/learn\/algo\/blind-hunter/);
  await expect(page.getByText("No handle yet")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in with Google" }).first()).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Strategy code" })).toContainText(
    "// kept through sign-in",
  );
});

test("a signed-in player picks a handle and keeps the session through a reload", async ({
  browser,
}) => {
  const player = await openPlayer(browser);
  await signInAt(player, "/battle");
  await player.page.getByRole("button", { name: "Ranked", exact: true }).click();
  await player.page.getByRole("button", { name: "Publish monster" }).click();
  await claimHandle(player);
  await player.page.reload();
  await expect(player.page.getByText(`Handle: ${player.handle}`)).toBeVisible();
});
