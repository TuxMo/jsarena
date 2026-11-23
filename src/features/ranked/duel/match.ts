import { AppearanceGenerator } from "../../../core/appearance/generator";
import type { AppearanceIdentity } from "../../../core/contracts/appearance";
import type { Strategy } from "../../../core/contracts/strategy";
import type { TurnRecord } from "../../../core/contracts/turn";
import { DuelReferee, type DuelVerdict } from "../../../core/engine/match/duel";
import { Match } from "../../../core/engine/match/loop";
import { DuelArena, DuelSide } from "../../../core/opponents/duel";
import {
  type Combatant,
  CombatantRole,
  type Replay,
  ReplayBuilder,
} from "../../../core/replay/record";
import { StrategyDecider, type StrategyRuntime } from "../../../core/sandbox/strategy";

export type RankedSides = {
  readonly own: Strategy;
  readonly opponent: Strategy;
  readonly seed: number;
  readonly appearance: AppearanceIdentity;
  readonly onTurn: (turn: TurnRecord) => void;
};
export class RankedMatch {
  private static readonly SCENARIO = { id: "ranked", version: 1 };

  readonly #runtime: StrategyRuntime;
  constructor(runtime: StrategyRuntime) {
    this.#runtime = runtime;
  }
  async play(sides: RankedSides): Promise<Replay<DuelVerdict>> {
    const match = await this.#run(sides);
    const combatants = this.#combatantsOf(sides);
    return new ReplayBuilder({
      scenario: RankedMatch.SCENARIO,
      seed: sides.seed,
      combatants,
      match,
    }).build();
  }
  #run(sides: RankedSides) {
    const deciders = new Map([
      [DuelSide.PLAYER.id, new StrategyDecider(this.#runtime, sides.own)],
      [DuelSide.RIVAL.id, new StrategyDecider(this.#runtime, sides.opponent)],
    ]);
    return new Match({
      initial: new DuelArena().create(sides.seed),
      deciders,
      referee: new DuelReferee(),
      onTurn: sides.onTurn,
    }).run();
  }
  #combatantsOf({ own, opponent, seed, appearance }: RankedSides): Combatant[] {
    const rivalAppearance = AppearanceGenerator.CURRENT.create(seed);
    return [
      {
        actorId: DuelSide.PLAYER.id,
        role: CombatantRole.PLAYER.name,
        appearance,
        language: own.language,
      },
      {
        actorId: DuelSide.RIVAL.id,
        role: CombatantRole.OPPONENT.name,
        appearance: rivalAppearance,
        language: opponent.language,
      },
    ];
  }
}
