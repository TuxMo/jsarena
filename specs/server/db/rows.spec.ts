import { Rows } from "@src/server/db/rows";
import { ApiError } from "@src/server/problems/api-error";
import { describe, expect, it } from "vitest";

describe("Rows", () => {
  it("answers the first row", () => {
    expect(new Rows(["one", "two"]).first()).toBe("one");
  });
  it("refuses with not-found when there is no row", () => {
    expect(() => new Rows([]).first()).toThrow(ApiError);
    expect(() => new Rows([]).first()).toThrow("not-found");
  });
  it("accepts a result with a row and refuses an empty one as not-found", () => {
    expect(() => new Rows(["one"]).assertPresent()).not.toThrow();
    expect(() => new Rows([]).assertPresent()).toThrow("not-found");
  });
  it("answers the first row or nothing", () => {
    expect([new Rows(["one"]).firstOrNone(), new Rows([]).firstOrNone()]).toEqual([
      "one",
      undefined,
    ]);
  });
});
