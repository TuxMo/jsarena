import { specController } from "@specs/helpers/game/draft-controller";
import { javascriptLesson } from "@specs/helpers/game/lessons";
import {
  NoReplacement,
  type Replacement,
  ReplacementChoice,
  ResetReplacement,
  SolutionReplacement,
} from "@src/features/learn/draft/replacement";
import { describe, expect, it, vi } from "vitest";

const { variant } = javascriptLesson();
const views = { none: () => "none", asked: (question: string) => question };
describe("Replacement", () => {
  it("asks nothing while no replacement is pending", () => {
    expect(NoReplacement.NONE.show(views)).toBe("none");
  });
  it("asks to replace the code with the starter code on a reset", () => {
    expect(ResetReplacement.ASKED.show(views)).toBe(
      "Replace your code with the starter code? Your current code stays in history.",
    );
  });
  it("replaces the code with the reference solution when a solution is confirmed", () => {
    const controller = specController();
    SolutionReplacement.ASKED.apply(controller, variant);
    expect(controller.replace).toHaveBeenCalledWith(variant.solution);
  });
  it("replaces nothing when nothing is pending", () => {
    const controller = specController();
    const none: Replacement = NoReplacement.NONE;
    none.apply(controller, variant);
    expect(controller.replace).not.toHaveBeenCalled();
  });
});
describe("ReplacementChoice", () => {
  it("moves to the pending replacement it was asked for", () => {
    const change = vi.fn();
    const choice = new ReplacementChoice(NoReplacement.NONE, change);
    choice.askReset();
    choice.askSolution();
    expect(change.mock.calls).toEqual([[ResetReplacement.ASKED], [SolutionReplacement.ASKED]]);
  });
  it("applies the pending replacement and clears it when confirmed", () => {
    const change = vi.fn();
    const controller = specController();
    new ReplacementChoice(ResetReplacement.ASKED, change).confirm(controller, variant);
    expect(controller.replace).toHaveBeenCalledWith(variant.starter);
    expect(change).toHaveBeenCalledWith(NoReplacement.NONE);
  });
  it("clears the pending replacement when cancelled", () => {
    const change = vi.fn();
    new ReplacementChoice(ResetReplacement.ASKED, change).cancel();
    expect(change).toHaveBeenCalledWith(NoReplacement.NONE);
  });
});
