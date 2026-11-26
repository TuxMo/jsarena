import { join } from "node:path";
import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";
import { ParityEvidence } from "../helpers/ui/parity-evidence.ts";
import { ADDRESS } from "../journeys/harness/address.ts";
import { typeAtEnd } from "../journeys/harness/play.ts";
import { chooseGoogleAccount, signIn } from "../journeys/harness/players.ts";

const RUN = { timeout: 30_000 };

test("idle shell state records geometry", async ({ browser }) => {
  const context = await signedIn(browser, "parity-sync-idle");
  const page = context.pages()[0] ?? (await context.newPage());
  await capture(page, "idle");
  await context.close();
});

test("synced shell state records geometry", async ({ browser }) => {
  const context = await signedIn(browser, "parity-sync-synced");
  const page = context.pages()[0] ?? (await context.newPage());
  await typeAtEnd(page, "// parity synced");
  await expect(page.getByRole("status").getByText("Synced")).toBeVisible(RUN);
  await capture(page, "synced");
  await context.close();
});

test("offline shell state records geometry", async ({ browser }) => {
  const context = await signedIn(browser, "parity-sync-offline");
  const page = context.pages()[0] ?? (await context.newPage());
  await context.setOffline(true);
  await typeAtEnd(page, "// parity offline");
  await expect(page.getByRole("status").getByText("Offline")).toBeVisible(RUN);
  await capture(page, "offline");
  await context.close();
});

test("failed shell state records geometry", async ({ browser }) => {
  const context = await signedIn(browser, "parity-sync-failed");
  const page = context.pages()[0] ?? (await context.newPage());
  await page.route("**/api/versions/**", (route) => route.fulfill({ status: 500, body: "{}" }));
  await typeAtEnd(page, "// parity failed");
  await expect(page.getByRole("status").getByText("Sync failed")).toBeVisible(RUN);
  await capture(page, "sync-failed");
  await context.close();
});

test("syncing shell state records geometry", async ({ browser }) => {
  const context = await signedIn(browser, "parity-sync-syncing");
  const page = context.pages()[0] ?? (await context.newPage());
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/versions/**", async (route) => {
    await held;
    await route.continue();
  });
  await typeAtEnd(page, "// parity syncing");
  await expect(page.getByRole("status").getByText("Syncing")).toBeVisible(RUN);
  await capture(page, "syncing");
  release();
  await context.close();
});

async function signedIn(browser: Browser, subject: string): Promise<BrowserContext> {
  const context = await browser.newContext({ viewport: { width: 1672, height: 941 } });
  await chooseGoogleAccount(context, subject, ADDRESS);
  const page = await context.newPage();
  await page.goto("/learn/js/wandering-skeleton");
  await signIn(page);
  await page.getByRole("textbox", { name: "Strategy code" }).waitFor();
  const keep = page.getByRole("button", { name: "Keep it in this browser only" });
  if (await keep.isVisible()) {
    await keep.click();
  }
  return context;
}

async function capture(page: Page, fixture: string): Promise<void> {
  const folder = join("artifacts/parity/shell/desktop", fixture);
  await new ParityEvidence(page, folder).capture(fixture);
}
