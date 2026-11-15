import { Delivered } from "@src/app/api/outcome";
import { PageState } from "@src/app/remote/page/page-state";
import { Paged } from "@src/app/remote/page/paged";
import { describe, expect, it, vi } from "vitest";

type Raw = { readonly names: readonly string[]; readonly more?: string };
const read = (raw: Raw) => ({ raw, items: raw.names, next: raw.more });
const VIEWS = { more: () => "more", empty: () => "empty", end: () => "end" };
function paged(names: readonly string[], more?: string): Paged<Raw, string> {
  const outcome = new Delivered(more === undefined ? { names } : { names, more });
  const state = PageState.first<Raw, string>().settled(outcome, undefined, read);
  return new Paged(state, vi.fn());
}
describe("Paged footer", () => {
  it("offers more while a next page exists", () => {
    expect(paged(["a"], "c1").footer(VIEWS)).toBe("more");
  });
  it("reports empty when nothing was found", () => {
    expect(paged([]).footer(VIEWS)).toBe("empty");
  });
  it("reports the end once every page is shown", () => {
    expect(paged(["a"]).footer(VIEWS)).toBe("end");
  });
});
