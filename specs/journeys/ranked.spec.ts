import { expect, test } from "@playwright/test";
import { openPlayer, publishCurrentDraft, signInAt, typeAtEnd } from "./harness/play";
import { uniqueName } from "./harness/players";

test("a ranked challenge ends with a submitted result that is not re-checked", async ({
  browser,
}) => {
  const rival = await openPlayer(browser);
  const rivalName = uniqueName("Rival");
  await signInAt(rival, "/battle");
  await typeAtEnd(rival.page, `// ${rivalName}`);
  await publishCurrentDraft(rival, rivalName);
  const challenger = await openPlayer(browser);
  const ownName = uniqueName("Own");
  await signInAt(challenger, "/battle");
  await typeAtEnd(challenger.page, `// ${ownName}`);
  await publishCurrentDraft(challenger, ownName);
  await challenger.page.reload();
  const tab = challenger.page.getByRole("button", { name: "Ranked", exact: true });
  await expect(async () => {
    await tab.click();
    await expect(tab).toHaveAttribute("aria-pressed", "true", { timeout: 1_000 });
  }).toPass();
  const opponents = challenger.page.getByRole("combobox", { name: "Opponent" });
  const option = opponents.locator("option", { hasText: rivalName });
  await opponents.selectOption((await option.getAttribute("value")) ?? "");
  await challenger.page.getByRole("button", { name: "Start challenge" }).click();
  await expect(
    challenger.page.getByText("Submitted. Accepted but not re-checked by the server."),
  ).toBeVisible({ timeout: 60_000 });
  await expect(challenger.page.getByText(/Rating change: [+-]?\d+/)).toBeVisible();
});
