import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const POLL = { timeout: 10_000 };

const SAVED_DATABASE = { name: "jsarena", records: "records" } as const;

function storedRecords(page: Page): Promise<string> {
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
    SAVED_DATABASE,
  );
}

async function storedAppearance(page: Page): Promise<string> {
  return /"appearance":\{[^}]*\}/.exec(await storedRecords(page))?.[0] ?? "";
}

async function typeAtEnd(page: Page, text: string): Promise<void> {
  const editor = page.getByRole("textbox", { name: "Strategy code" });
  await editor.locator(".cm-line").last().click();
  await page.keyboard.press("End");
  await page.keyboard.type(text);
}

test("deep links to both modes load directly", async ({ page }) => {
  for (const [path, heading] of [
    ["/learn", "Haunted Runtime"],
    ["/learn/algo/blind-hunter", "The Blind Hunter"],
    ["/battle", "Monster Pit"],
    ["/monsters", "Monster Lab"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
});

test("a lesson draft survives a page reload", async ({ page }) => {
  await page.goto("/learn/algo/blind-hunter");
  await typeAtEnd(page, "// kept across reloads");
  await expect.poll(() => storedRecords(page), POLL).toContain("// kept across reloads");
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Strategy code" })).toContainText(
    "// kept across reloads",
  );
});

test("battle edits made after Try in Battle survive a reload", async ({ page }) => {
  await page.goto("/learn/js/wandering-skeleton");
  await page.getByRole("button", { name: "Try in Battle" }).first().click();
  await expect(page).toHaveURL(/\/battle\?draft=[0-9a-f-]+&from=wandering-skeleton$/);
  await typeAtEnd(page, "// my battle tweak");
  await expect.poll(() => storedRecords(page), POLL).toContain("// my battle tweak");
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Strategy code" })).toContainText(
    "// my battle tweak",
  );
});

test("monster previews can be cancelled and saved looks survive a reload", async ({ page }) => {
  await page.goto("/battle");
  const monster = page.getByRole("img", { name: /^Your monster: / });
  const original = await monster.getAttribute("aria-label");
  await expect.poll(() => storedAppearance(page), POLL).not.toBe("");
  const saved = await storedAppearance(page);
  await page.getByRole("button", { name: "Change look" }).click();
  await page.getByRole("button", { name: "Reroll appearance" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect.poll(() => storedAppearance(page), POLL).toBe(saved);
  await expect(monster).toHaveAttribute("aria-label", original ?? "");
  await page.getByRole("button", { name: "Change look" }).click();
  await page.getByRole("button", { name: "Reroll appearance" }).click();
  await page.getByRole("button", { name: "Save appearance" }).click();
  await expect.poll(() => storedAppearance(page), POLL).not.toBe(saved);
  const changed = await monster.getAttribute("aria-label");
  await page.reload();
  await expect(monster).toHaveAttribute("aria-label", changed ?? "");
});

test("a strategy can be exported as a file and imported back", async ({ page }, testInfo) => {
  await page.goto("/battle");
  await page.getByRole("button", { name: "Export strategy" }).click();
  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download strategy file" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("jsarena-strategy.json");
  const saved = testInfo.outputPath("strategy.json");
  await download.saveAs(saved);
  expect(JSON.parse(await readFile(saved, "utf8"))).toMatchObject({
    format: "jsarena-strategy",
    schemaVersion: 2,
    strategy: { language: "javascript" },
  });

  await page.getByRole("textbox", { name: "Strategy code" }).locator(".cm-line").first().click();
  await page.keyboard.type("// changed ");
  await page.getByLabel("Import strategy").setInputFiles(saved);
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Imported My pit strategy.");
  await expect(page.getByRole("textbox", { name: "Strategy code" })).not.toContainText(
    "// changed",
  );
});

test("the player's code never reaches the host page's globals", async ({ page }) => {
  await page.goto("/battle");
  const editor = page.getByRole("textbox", { name: "Strategy code" });
  await editor.locator(".cm-line").first().click();
  await page.keyboard.press("Home");
  await page.keyboard.type("globalThis.escaped = true; ");
  await page.getByRole("button", { name: "Run match" }).click();
  await expect(page.getByRole("heading", { name: "Result" })).toBeVisible({ timeout: 30_000 });
  expect(await page.evaluate(() => "escaped" in globalThis)).toBe(false);
});
