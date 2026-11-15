import { BatchResults } from "@src/server/db/batch-results";
import { Changes } from "@src/server/db/changes";
import { describe, expect, it } from "vitest";

describe("BatchResults", () => {
  const results = new BatchResults([new Changes(1), new Changes(5), new Changes(0)]);

  it("answers the changes of the first statement", () => {
    expect(results.first().isOne()).toBe(true);
  });

  it("answers the changes of the last statement", () => {
    expect(results.last().isOne()).toBe(false);
  });

  it("reports no changes for an empty batch", () => {
    expect(new BatchResults([]).first().isOne()).toBe(false);
    expect(new BatchResults([]).last().isOne()).toBe(false);
  });
});
