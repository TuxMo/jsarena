import { expect, type Page, test } from "@playwright/test";
import { openPlayer, savedRecords, signInAt, typeAtEnd } from "./harness/play";

const MARKER = "// written on the first device";

type Upload = { readonly path: string; readonly body: string; readonly ok: boolean };

function recordUploads(page: Page): Upload[] {
  const uploads: Upload[] = [];
  page.on("response", (response) => {
    const request = response.request();
    if (request.method() === "PUT") {
      uploads.push({
        path: new URL(response.url()).pathname,
        body: request.postData() ?? "",
        ok: response.ok(),
      });
    }
  });
  return uploads;
}

function draftHoldsMarker(uploads: readonly Upload[], marker: string): boolean {
  const version = uploads.find(
    (upload) =>
      upload.ok && upload.path.startsWith("/api/versions/") && upload.body.includes(marker),
  );
  const versionId = version?.path.split("/").at(-1) ?? "";
  return (
    version !== undefined &&
    uploads.some(
      (upload) =>
        upload.ok && upload.path.startsWith("/api/drafts/") && upload.body.includes(versionId),
    )
  );
}

test("a draft saved on one device appears on a second signed-in device", async ({ browser }) => {
  const subject = `sync_${Date.now()}`;
  const first = await openPlayer(browser, subject);
  await first.page.goto("/learn/algo/blind-hunter");
  await typeAtEnd(first.page, MARKER);
  await expect.poll(() => savedRecords(first.page)).toContain(MARKER);
  await signInAt(first, "/learn/algo/blind-hunter");
  const uploads = recordUploads(first.page);
  await first.page.getByRole("button", { name: "Import my progress" }).click();
  await expect.poll(() => draftHoldsMarker(uploads, MARKER)).toBe(true);
  const second = await openPlayer(browser, subject);
  await signInAt(second, "/");
  await expect.poll(() => savedRecords(second.page), { timeout: 15_000 }).toContain(MARKER);
  await second.page.goto("/learn/algo/blind-hunter");
  await expect(second.page.getByRole("textbox", { name: "Strategy code" })).toContainText(MARKER);
});
