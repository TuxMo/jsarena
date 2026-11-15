import { specView } from "@specs/helpers/game/view";
import type { DecisionResult } from "@src/core/contracts/decision";
import { StrategyDecider } from "@src/core/sandbox/strategy";
import { describe, expect, it, vi } from "vitest";

const VIEW = specView({ turn: 4 });

const WAITED: DecisionResult = { decision: { kind: "action", action: { type: "wait" } }, logs: [] };
const STRATEGY = { language: "javascript", source: "function decide() {}" };

describe("StrategyDecider", () => {
  it("asks the runtime to run the strategy against the view", async () => {
    const runtime = { decide: vi.fn().mockResolvedValue(WAITED) };
    await new StrategyDecider(runtime, STRATEGY).decide(VIEW);
    expect(runtime.decide).toHaveBeenCalledWith({ strategy: STRATEGY, view: VIEW });
  });

  it("returns the runtime's result unchanged", async () => {
    const runtime = { decide: vi.fn().mockResolvedValue(WAITED) };
    expect(await new StrategyDecider(runtime, STRATEGY).decide(VIEW)).toBe(WAITED);
  });
});
