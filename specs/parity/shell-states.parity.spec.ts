import { join } from "node:path";
import { type Browser, type BrowserContext, type Page, test } from "@playwright/test";
import { ParityEvidence } from "../helpers/ui/parity-evidence.ts";
import { ADDRESS } from "../journeys/harness/address.ts";
import { claimHandle, type Player } from "../journeys/harness/play.ts";
import { chooseGoogleAccount, signIn } from "../journeys/harness/players.ts";

const VIEWPORTS = [
  { name: "desktop", width: 1672, height: 941 },
  { name: "wide", width: 1920, height: 1080 },
  { name: "ultra-wide", width: 2560, height: 1440 },
] as const;

for (const viewport of VIEWPORTS) {
  test(`${viewport.name} signed-out shell records geometry`, async ({ browser }) => {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    await page.goto("/");
    await page.locator(".landing-journey").waitFor();
    await capture(page, viewport.name, "signed-out");
    await page.close();
  });

  test(`${viewport.name} signed-in shell records stable geometry`, async ({ browser }) => {
    const context = await signedIn(browser, viewport, `parity-${viewport.name}-handled`);
    const page = context.pages()[0] ?? (await context.newPage());
    const player: Player = {
      page,
      handle: `parity_${viewport.name.replace("-", "_")}`,
      subject: "",
    };
    const choose = page.getByRole("button", { name: "Choose your handle" });
    if (await choose.isVisible()) {
      await choose.click();
      await claimHandle(player);
    }
    await capture(page, viewport.name, "signed-in-handle");
    await context.close();
  });
}

test("desktop signed-in shell without a handle records geometry", async ({ browser }) => {
  const context = await signedIn(browser, VIEWPORTS[0], "parity-desktop-no-handle");
  const page = context.pages()[0] ?? (await context.newPage());
  await capture(page, "desktop", "signed-in-no-handle");
  await context.close();
});

async function signedIn(
  browser: Browser,
  viewport: (typeof VIEWPORTS)[number],
  subject: string,
): Promise<BrowserContext> {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await chooseGoogleAccount(context, subject, ADDRESS);
  const page = await context.newPage();
  await page.goto("/");
  await signIn(page);
  await page.locator(".landing-journey").waitFor();
  return context;
}

async function capture(page: Page, viewport: string, fixture: string): Promise<void> {
  const folder = join("artifacts/parity/shell", viewport, fixture);
  await new ParityEvidence(page, folder).capture(fixture);
}
