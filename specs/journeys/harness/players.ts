import type { BrowserContext, Page } from "@playwright/test";
import { SUBJECT_COOKIE } from "./address";

export const SIGN_IN_BUTTON = "Sign in with Google";

export function uniqueName(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function chooseGoogleAccount(
  context: BrowserContext,
  subject: string,
  origin: string,
): Promise<void> {
  await context.addCookies([{ name: SUBJECT_COOKIE, value: subject, url: origin }]);
}

export async function signIn(page: Page): Promise<void> {
  await page.getByRole("button", { name: SIGN_IN_BUTTON }).first().click();
  await page.getByRole("button", { name: "Sign out" }).waitFor({ timeout: 15_000 });
}
