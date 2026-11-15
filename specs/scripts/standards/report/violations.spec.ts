import { describe, expect, it } from "vitest";
import { Place } from "../../../../scripts/standards/report/place.ts";
import { Violation } from "../../../../scripts/standards/report/violation.ts";
import { Violations } from "../../../../scripts/standards/report/violations.ts";

const violationAt = (file: string, line: number): Violation =>
  new Violation(new Place(file, line), { rule: "else", message: "no else" });

describe("Violations content", () => {
  it("is empty when it holds nothing", () => {
    expect(new Violations([]).isEmpty()).toBe(true);
  });

  it("is not empty when it holds a violation", () => {
    expect(new Violations([violationAt("a.ts", 1)]).isEmpty()).toBe(false);
  });

  it("merges groups into one collection", () => {
    const first = new Violations([violationAt("a.ts", 1)]);
    const merged = Violations.merge([first, new Violations([violationAt("b.ts", 1)])]);
    expect(merged.lines()).toHaveLength(2);
  });
});

describe("Violations output", () => {
  it("describes violations ordered by file and then line", () => {
    const violations = new Violations([
      violationAt("b.ts", 1),
      violationAt("a.ts", 9),
      violationAt("a.ts", 2),
    ]);
    expect(violations.lines()).toEqual([
      "a.ts:2 else no else",
      "a.ts:9 else no else",
      "b.ts:1 else no else",
    ]);
  });

  it("reports one line per violation, each ending with a newline", () => {
    expect(new Violations([violationAt("a.ts", 1)]).render()).toBe("a.ts:1 else no else\n");
  });

  it("reports nothing for an empty collection", () => {
    expect(new Violations([]).render()).toBe("");
  });
});
