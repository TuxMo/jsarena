import { ApiFailure } from "@src/app/api/failure";
import { Delivered, Refused } from "@src/app/api/outcome";
import { PageState } from "@src/app/remote/page/page-state";
import { describe, expect, it } from "vitest";

type Raw = { readonly names: readonly string[]; readonly more?: string };
const read = (raw: Raw) => ({
  raw,
  items: raw.names,
  next: raw.more,
});
const ok = (names: readonly string[], more?: string) =>
  new Delivered(more === undefined ? { names } : { names, more });
const FAILURE = new Refused(ApiFailure.of("db.failed"));
const VIEWS = { loading: () => "loading", failed: () => "failed", ready: () => "ready" };
const first = () => PageState.first<Raw, string>();
describe("PageState", () => {
  it("starts loading with nothing collected", () => {
    const state = first();
    expect([state.remote().show(VIEWS), state.collected().items()]).toEqual(["loading", []]);
  });
  it("is loading again while another request is out, keeping what it has", () => {
    const state = first()
      .settled(ok(["a"], "c1"), undefined, read)
      .waiting();
    expect([state.remote().show(VIEWS), state.collected().items()]).toEqual(["loading", ["a"]]);
  });
  it("is ready with the collected items after a page arrives", () => {
    const state = first().settled(ok(["a"]), undefined, read);
    expect([state.remote().show(VIEWS), state.collected().items()]).toEqual(["ready", ["a"]]);
  });
  it("fails without losing what it had collected", () => {
    const state = first()
      .settled(ok(["a"], "c1"), undefined, read)
      .settled(FAILURE, "c1", read);
    expect([state.remote().show(VIEWS), state.collected().items()]).toEqual(["failed", ["a"]]);
  });
});
