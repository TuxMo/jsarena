import { Query } from "@src/server/db/query";
import { describe, expect, it } from "vitest";

describe("Query", () => {
  it("keeps the statement text and its bound values in order", () => {
    const query = Query.of("SELECT ?, ?", 1, "two");
    expect(query.sql()).toBe("SELECT ?, ?");
    expect(query.values()).toEqual([1, "two"]);
  });

  it("has no values when none are given", () => {
    expect(Query.of("SELECT 1").values()).toEqual([]);
  });
});
