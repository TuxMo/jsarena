import type { Strategy } from "../../../../core/contracts/strategy";
import type { PlayerView } from "../../../../core/contracts/view";
import { Perspective } from "../../../../core/engine/turn/view";
import { DuelArena, DuelSide } from "../../../../core/opponents/duel";
import type { StrategyRuntime } from "../../../../core/sandbox/strategy";
import { type CheckResult, DecisionCheck } from "./result";

export class SandboxCheck {
  private static readonly SEED = 1;
  readonly #runtime: StrategyRuntime;

  constructor(runtime: StrategyRuntime) {
    this.#runtime = runtime;
  }

  async run(strategy: Strategy): Promise<CheckResult> {
    const { decision } = await this.#runtime.decide({ strategy, view: this.#view() });
    return new DecisionCheck(decision).result();
  }

  #view(): PlayerView {
    return Perspective.of(new DuelArena().create(SandboxCheck.SEED), DuelSide.PLAYER.id).view();
  }
}
