import { describe, expect, it } from "vitest";
import { Bound } from "../../../../../scripts/standards/rules/limit/bound.ts";
import { Limit } from "../../../../../scripts/standards/rules/limit/limit.ts";
import { ParameterMeasure } from "../../../../../scripts/standards/rules/measures/parameter-measure.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const found = (text: string) =>
  new Limit(new ParameterMeasure(), new Bound("parameter-count", 3)).check(
    new SourceFile("src/a.ts", text).parse(),
  );
describe("Limit", () => {
  it("reports a subject whose count exceeds the bound, with the bound id and the measure unit", () => {
    const text = "\nfunction run(a, b, c, d) {}";
    expect(found(text).lines()).toEqual([
      "src/a.ts:2 parameter-count 4 parameters; the limit is 3",
    ]);
  });
  it("accepts a subject at the bound", () => {
    expect(found("function run(a, b, c) {}").isEmpty()).toBe(true);
  });
});
