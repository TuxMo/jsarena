import { expect, test } from "@playwright/test";

test("the application renders with its reproducible display, interface, and code faces", async ({
  page,
}) => {
  await page.goto("/learn/js/wandering-skeleton");
  await page.getByRole("textbox", { name: "Strategy code" }).waitFor();
  const families = await page.evaluate(() => [
    getComputedStyle(document.querySelector(".brand") as Element).fontFamily,
    getComputedStyle(document.body).fontFamily,
    getComputedStyle(document.querySelector(".cm-content") as Element).fontFamily,
  ]);
  expect(families).toEqual([
    '"Source Serif 4", Georgia, "Times New Roman", serif',
    "Inter, ui-sans-serif, system-ui, sans-serif",
    '"JetBrains Mono", SFMono-Regular, Consolas, monospace',
  ]);
});
