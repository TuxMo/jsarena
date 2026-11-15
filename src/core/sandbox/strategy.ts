import type { DecisionResult } from "../contracts/decision";
import type { LanguageId, Strategy } from "../contracts/strategy";
import type { PlayerView } from "../contracts/view";
import type { Decider } from "../engine/match/loop";
export type StrategyRequest = { readonly strategy: Strategy; readonly view: PlayerView };
export interface StrategyRuntime {
  decide(request: StrategyRequest): Promise<DecisionResult>;
}
export class StrategyDecider implements Decider {
  constructor(
    private readonly runtime: StrategyRuntime,
    private readonly strategy: Strategy,
  ) {}
  decide(view: PlayerView): Promise<DecisionResult> {
    return this.runtime.decide({ strategy: this.strategy, view });
  }
}
export interface LanguageRuntimes extends StrategyRuntime {
  languages(): LanguageId[];
  supports(language: LanguageId): boolean;
  cancel(): void;
  dispose(): void;
}
