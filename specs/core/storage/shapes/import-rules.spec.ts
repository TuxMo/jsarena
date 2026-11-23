import { ImportProblem } from "@src/core/storage/import-problem";
import { ImportRules, StrategyFileFormat } from "@src/core/storage/shapes/import-rules";
import { describe, expect, it } from "vitest";

const file = {
  ...StrategyFileFormat.CURRENT.header(),
  name: "Lantern",
  strategy: { language: "javascript", source: "x" },
  appearance: {
    seed: 1,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
};
describe("ImportRules", () => {
  const rules = new ImportRules(["javascript"]);
  it("finds nothing broken in a valid file", () => {
    expect(rules.firstBroken(file)).toBeUndefined();
  });
  it("reports the first rule in order when several are broken", () => {
    expect(rules.firstBroken({ ...file, name: "", appearance: 1 })).toBe(
      ImportProblem.INVALID_NAME,
    );
  });
  it("refuses a file that is not an object", () => {
    expect(rules.firstBroken(5)).toBe(ImportProblem.NOT_A_STRATEGY);
  });
});
