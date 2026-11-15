import { Collected } from "@src/app/remote/page/collected";
import { describe, expect, it } from "vitest";

const FIRST = { raw: "first", items: ["a", "b"], next: "c1" };
const LAST = { raw: "last", items: ["c"], next: undefined };
describe("Collected", () => {
  it("starts with nothing and no next cursor", () => {
    const empty = Collected.empty<string, string>();
    expect([empty.items(), empty.latest(), empty.next()]).toEqual([[], undefined, undefined]);
  });
  it("appends a page requested with a cursor", () => {
    const collected = Collected.empty<string, string>().with(FIRST, undefined).with(LAST, "c1");
    expect([collected.items(), collected.latest(), collected.next()]).toEqual([
      ["a", "b", "c"],
      "last",
      undefined,
    ]);
  });
  it("starts over when the first page is requested again", () => {
    const collected = Collected.empty<string, string>()
      .with(FIRST, undefined)
      .with(LAST, undefined);
    expect(collected.items()).toEqual(["c"]);
  });
});
