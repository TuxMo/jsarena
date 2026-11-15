import { expect, test } from "@playwright/test";
import { openPlayer, publishCurrentDraft, signInAt, typeAtEnd } from "./harness/play";
import { uniqueName } from "./harness/players";

test("a reported bot is hidden from the gallery while it is reviewed", async ({ browser }) => {
  const author = await openPlayer(browser);
  const name = uniqueName("Reported");
  await signInAt(author, "/battle");
  await typeAtEnd(author.page, `// ${name}`);
  const botLink = await publishCurrentDraft(author, name);
  const reporter = await openPlayer(browser);
  await signInAt(reporter, botLink);
  await reporter.page.getByRole("button", { name: "Report this bot" }).click();
  await reporter.page.getByRole("button", { name: "Send report" }).click();
  await expect(reporter.page.getByText(/Report sent. This bot is hidden/)).toBeVisible();
  await reporter.page.goto("/gallery");
  await expect(reporter.page.getByRole("link", { name: `View ${name}` })).toHaveCount(0);
});
