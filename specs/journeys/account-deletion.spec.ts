import { expect, test } from "@playwright/test";
import { openPlayer, publishCurrentDraft, savedRecords, signInAt, typeAtEnd } from "./harness/play";
import { uniqueName } from "./harness/players";

test("deleting the account removes online data and keeps this browser's saves", async ({
  browser,
}) => {
  const player = await openPlayer(browser);
  const name = uniqueName("Doomed");
  await signInAt(player, "/battle");
  await typeAtEnd(player.page, `// ${name}`);
  await expect.poll(() => savedRecords(player.page)).toContain(name);
  await publishCurrentDraft(player, name);
  await player.page.getByRole("button", { name: "Close", exact: true }).click();
  await player.page.getByRole("button", { name: "Delete my account" }).click();
  await player.page.getByRole("button", { name: "Yes, delete my account" }).click();
  await expect(player.page.getByText(/Your account was deleted/)).toBeVisible();
  await player.page.goto("/gallery");
  await expect(player.page.getByRole("link", { name: `View ${name}` })).toHaveCount(0);
  await player.page.goto("/battle");
  await expect(player.page.getByRole("textbox", { name: "Strategy code" })).toContainText(name);
});
