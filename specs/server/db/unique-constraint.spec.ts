import { UniqueConstraint } from "@src/server/db/unique-constraint";
import { describe, expect, it } from "vitest";

const wrapped = (message: string) =>
  new Error("Failed query", { cause: new Error(`D1_ERROR: ${message}: SQLITE_CONSTRAINT`) });
describe("UniqueConstraint", () => {
  it("recognises a violation of the named column in a nested cause", () => {
    const failure = wrapped("UNIQUE constraint failed: player.handleKey");
    expect(new UniqueConstraint("player", "handleKey").isRaisedBy(failure)).toBe(true);
  });
  it("recognises a violation of any column of the named table", () => {
    const failure = wrapped("UNIQUE constraint failed: report.reporterId, report.targetId");
    expect(new UniqueConstraint("report").isRaisedBy(failure)).toBe(true);
  });
  it("ignores a violation of another table", () => {
    const failure = wrapped("UNIQUE constraint failed: player.handleKey");
    expect(new UniqueConstraint("report").isRaisedBy(failure)).toBe(false);
  });
  it("ignores a failure that is not an error", () => {
    expect(new UniqueConstraint("report").isRaisedBy("UNIQUE constraint failed: report.")).toBe(
      false,
    );
  });
});
