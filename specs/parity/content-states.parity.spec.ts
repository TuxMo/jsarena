import { join } from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { ParityEvidence } from "../helpers/ui/parity-evidence.ts";

const APPEARANCE = {
  seed: 424_242,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  },
};

test("empty Gallery records responsive evidence", async ({ page }) => {
  await gallery(page, []);
  await expect(page.locator(".notice")).toBeVisible();
  await capture(page, "empty-data");
});

test("maximum-length Gallery content records responsive evidence", async ({ page }) => {
  const entries = Array.from({ length: 6 }, (_unused, index) => entry(index, true));
  await gallery(page, entries);
  await page.locator(".gallery-entry").first().waitFor();
  await capture(page, "long-content");
});

test("maximum Gallery page count records responsive evidence", async ({ page }) => {
  const entries = Array.from({ length: 30 }, (_unused, index) => entry(index, false));
  await gallery(page, entries);
  await expect(page.locator(".gallery-entry")).toHaveCount(30);
  await capture(page, "maximum-count");
});

async function gallery(page: Page, entries: readonly object[]): Promise<void> {
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.route("**/api/gallery?**", (route) =>
    route.fulfill({ json: { items: entries, nextCursor: null } }),
  );
  await page.goto("/gallery");
}

async function capture(page: Page, fixture: string): Promise<void> {
  const folder = join("artifacts/parity/states/gallery/desktop", fixture);
  await new ParityEvidence(page, folder).capture(fixture);
}

function entry(index: number, long: boolean): object {
  return {
    id: `content-bot-${index}`,
    displayName: long ? "L".repeat(48) : `Lantern Warden ${index + 1}`,
    description: long ? "D".repeat(280) : "Controls the center before striking.",
    ownerHandle: long ? "handle_with_maximum_width" : "ember",
    appearance: APPEARANCE,
    firstPublishedAt: Date.UTC(2026, 9, 31),
    revision: 3,
    rating: 1634,
    ranked: true,
    verifiedMatches: 18,
    verifiedWins: 12,
    forkedFrom: null,
  };
}
