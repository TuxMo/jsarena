import type { DecisionResult } from "../contracts/decision";
import type { Strategy } from "../contracts/strategy";
import type { PlayerView } from "../contracts/view";
import type { Decider } from "../engine/match/loop";

export type StrategyRequest = { readonly strategy: Strategy; readonly view: PlayerView };

export type StrategyRuntime = { decide(request: StrategyRequest): Promise<DecisionResult> };

export function strategyDecider(runtime: StrategyRuntime, strategy: Strategy): Decider {
  return { decide: (view) => runtime.decide({ strategy, view }) };
}
