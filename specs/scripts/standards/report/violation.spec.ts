import { describe, expect, it } from "vitest";
import { Place } from "../../../../scripts/standards/report/place.ts";
import { Violation } from "../../../../scripts/standards/report/violation.ts";

const at = (file: string, line: number) =>
  new Violation(new Place(file, line), { rule: "else", message: "no else" });
describe("Violation", () => {
  it("describes itself as file:line rule message", () => {
    expect(at("src/a.ts", 7).describe()).toBe("src/a.ts:7 else no else");
  });
  it("orders by place", () => {
    expect(at("a.ts", 1).compareTo(at("a.ts", 2))).toBeLessThan(0);
    expect(at("b.ts", 1).compareTo(at("a.ts", 9))).toBeGreaterThan(0);
  });
});
