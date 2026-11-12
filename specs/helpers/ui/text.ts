import { expect } from "vitest";
import type { Locator } from "vitest/browser";

export async function expectText(
  locator: Locator,
  pattern: RegExp,
  timeout = 5_000,
): Promise<void> {
  await expect.poll(() => locator.query()?.textContent ?? "", { timeout }).toMatch(pattern);
}
