import { PagedRead } from "@src/app/sync/paged-read";
import { describe, expect, it } from "vitest";

const PAGES = new Map([
  [undefined, { items: ["a", "b"], next: "one" }],
  ["one", { items: ["c"], next: undefined }],
]);
async function readPage(cursor: string | undefined) {
  return PAGES.get(cursor) ?? { items: [], next: undefined };
}
describe("PagedRead", () => {
  it("collects the items of every page", async () => {
    expect(await new PagedRead(readPage).all()).toEqual(["a", "b", "c"]);
  });
  it("yields the items of every page in order", async () => {
    const seen: string[] = [];
    for await (const item of new PagedRead(readPage)) {
      seen.push(item);
    }
    expect(seen).toEqual(["a", "b", "c"]);
  });
  it("asks for each page with the cursor of the page before", async () => {
    const cursors: (string | undefined)[] = [];
    const read = (cursor: string | undefined) => {
      cursors.push(cursor);
      return readPage(cursor);
    };
    await new PagedRead(read).all();
    expect(cursors).toEqual([undefined, "one"]);
  });
  it("stops with the failure of a page that cannot be read", async () => {
    const failing = () => Promise.reject(new Error("down"));
    await expect(new PagedRead(failing).all()).rejects.toThrow("down");
  });
});
