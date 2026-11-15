import { ApiError } from "@src/server/problems/api-error";
import { DatabaseFailed } from "@src/server/problems/database-failed";
import { describe, expect, it } from "vitest";

describe("DatabaseFailed", () => {
  it("answers with the db.failed code and status 500", () => {
    const failure = new DatabaseFailed(new Error("D1_ERROR: secret"));
    expect(failure).toBeInstanceOf(ApiError);
    expect([failure.status, failure.code, failure.message]).toEqual([
      500,
      "db.failed",
      "db.failed",
    ]);
  });
  it("keeps the database error as its cause", () => {
    const cause = new Error("D1_ERROR: secret");
    expect(new DatabaseFailed(cause).cause).toBe(cause);
  });
});
