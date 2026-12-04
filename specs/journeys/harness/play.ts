import type { Browser, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { ADDRESS } from "./address";
import { chooseGoogleAccount, signIn, uniqueName } from "./players";

export type Player = { readonly page: Page; readonly handle: string; readonly subject: string };

const SAVED = { name: "jsarena", records: "records" } as const;

export function savedRecords(page: Page): Promise<string> {
  return page.evaluate(
    ({ name, records }) =>
      new Promise<string>((resolve, reject) => {
        const opening = indexedDB.open(name);
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const reading = opening.result.transaction(records).objectStore(records).getAll();
          reading.onerror = () => reject(reading.error);
          reading.onsuccess = () => {
            opening.result.close();
            resolve(JSON.stringify(reading.result));
          };
        };
      }),
    SAVED,
  );
}

export async function typeAtEnd(page: Page, text: string): Promise<void> {
  const editor = page.getByRole("textbox", { name: "Strategy code" });
  await editor.locator(".cm-line").last().click();
  await page.keyboard.press("End");
  await page.keyboard.type(text);
}

export function recordApiCalls(page: Page): string[] {
  const calls: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/api/")) {
      calls.push(`${request.method()} ${pathname}`);
    }
  });
  return calls;
}

export async function openPlayer(
  browser: Browser,
  subject = uniqueName("subject"),
): Promise<Player> {
  const context = await browser.newContext();
  await chooseGoogleAccount(context, subject, ADDRESS);
  const page = await context.newPage();
  return { page, handle: uniqueName("p"), subject };
}

export async function signInAt(player: Player, path: string): Promise<void> {
  await player.page.goto(path);
  await signIn(player.page);
}

export async function claimHandle(player: Player): Promise<void> {
  const dialog = player.page.getByRole("dialog", { name: "Choose your handle" });
  await dialog.getByLabel("Handle", { exact: true }).fill(player.handle);
  await dialog.getByRole("button", { name: "Save handle" }).click();
}

export async function publishCurrentDraft(player: Player, name: string): Promise<string> {
  const { page } = player;
  await page.getByRole("button", { name: "Ranked", exact: true }).click();
  await page.getByRole("button", { name: "Publish monster" }).click();
  if (await page.getByRole("dialog", { name: "Choose your handle" }).isVisible()) {
    await claimHandle(player);
  }
  const publishing = page.getByRole("dialog", { name: "Publish monster" });
  await expect(publishing.getByText(/Anyone can read the code/)).toBeVisible();
  await publishing.getByLabel("Monster name").fill(name);
  await publishing.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(publishing.getByText(/Your monster is now in the gallery/)).toBeVisible();
  return (
    (await publishing
      .getByRole("link", { name: "View your published monster" })
      .getAttribute("href")) ?? ""
  );
}
