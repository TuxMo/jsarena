import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { ParityEvidence } from "../helpers/ui/parity-evidence.ts";

test("storage-disabled shell state records geometry", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      value: {
        open: () => {
          throw new Error("Storage disabled by browser");
        },
      },
    });
  });
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.goto("/");
  await expect(page.getByText("Saves are off in this browser.", { exact: false })).toBeVisible();
  const folder = join("artifacts/parity/shell/desktop/storage-disabled");
  await new ParityEvidence(page, folder).capture("storage-disabled");
});
