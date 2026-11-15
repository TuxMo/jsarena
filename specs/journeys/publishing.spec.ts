import { expect, test } from "@playwright/test";
import { openPlayer, publishCurrentDraft, signInAt, typeAtEnd } from "./harness/play";
import { uniqueName } from "./harness/players";

test("publishing shows the readable-source warning, then the monster appears in the gallery", async ({
  browser,
}) => {
  const author = await openPlayer(browser);
  const name = uniqueName("Knight");
  await signInAt(author, "/battle");
  await typeAtEnd(author.page, `// ${name}`);
  await publishCurrentDraft(author, name);
  await author.page.goto("/gallery");
  await expect(author.page.getByRole("link", { name: `View ${name}` })).toBeVisible();
});

test("starting from another player's bot keeps a forked-from link after publishing", async ({
  browser,
}) => {
  const author = await openPlayer(browser);
  const original = uniqueName("Original");
  await signInAt(author, "/battle");
  await typeAtEnd(author.page, `// ${original}`);
  const botLink = await publishCurrentDraft(author, original);
  const forker = await openPlayer(browser);
  await forker.page.goto(botLink);
  await forker.page.getByRole("button", { name: "Start from this bot" }).click();
  await expect(forker.page).toHaveURL(/\/battle\?draft=/);
  await signInAt(forker, forker.page.url().replace(/^https?:\/\/[^/]+/, ""));
  const fork = uniqueName("Fork");
  await typeAtEnd(forker.page, `// ${fork}`);
  const forkLink = await publishCurrentDraft(forker, fork);
  await forker.page.goto(forkLink);
  await expect(
    forker.page.getByRole("link", { name: `Forked from ${author.handle}` }),
  ).toBeVisible();
});
