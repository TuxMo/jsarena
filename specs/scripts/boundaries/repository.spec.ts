import { describe, expect, it } from "vitest";
import { SourceScan } from "../../../scripts/boundaries/scan.ts";

describe("the repository sources", () => {
  it("break no import boundary, console ban, or query rule", () => {
    expect(new SourceScan(process.cwd()).violations()).toEqual([]);
  });
});
