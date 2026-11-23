import type { AppearanceIdentity } from "../contracts/appearance";
import type { ArenaState, BoardLayout } from "../contracts/state";
import type { Strategy } from "../contracts/strategy";
import type { TurnRecord } from "../contracts/turn";
import { DuelReferee, type DuelVerdict } from "../engine/match/duel";
import { type Decider, Match } from "../engine/match/loop";
import { ArenaRules, ArenaSetup } from "../engine/match/setup";
import type { OpeningRecord } from "../replay/opening-record";
import { type Combatant, CombatantRole, type Replay, ReplayBuilder } from "../replay/record";
import { StrategyDecider, type StrategyRuntime } from "../sandbox/strategy";
import type { Opponent } from "./roster";
export class DuelSide<Id extends string = string> {
  static readonly PLAYER = new DuelSide("player");
  static readonly RIVAL = new DuelSide("rival");
  private constructor(readonly id: Id) {}
  equals(other: DuelSide): boolean {
    return this.id === other.id;
  }
}
export class DuelArena {
  private static readonly ROWS = [
    "........",
    "..#.....",
    "....#...",
    ".#....#.",
    ".#....#.",
    "...#....",
    ".....#..",
    "........",
  ];
  constructor(private readonly rows: readonly string[] = DuelArena.ROWS) {}
  board(): BoardLayout {
    return { rows: this.rows };
  }
  create(seed: number): ArenaState {
    const { PLAYER, RIVAL } = DuelSide;
    return new ArenaSetup({
      board: this.board(),
      placements: [
        { id: PLAYER.id, team: PLAYER.id, position: { x: 0, y: 0 } },
        { id: RIVAL.id, team: RIVAL.id, position: { x: 7, y: 7 } },
      ],
      rules: ArenaRules.DEFAULT.settings(),
      seed,
    }).create();
  }
}
export type DuelAttempt = {
  readonly opponent: Opponent;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
  readonly onTurn?: (turn: TurnRecord) => void;
};
class DuelCombatants {
  constructor(private readonly attempt: DuelAttempt) {}
  list(): Combatant[] {
    const { strategy, appearance, opponent } = this.attempt;
    const { appearance: rivalAppearance, strategy: rivalStrategy } = opponent;
    const player = { role: CombatantRole.PLAYER.name, appearance, language: strategy.language };
    const rival = {
      role: CombatantRole.OPPONENT.name,
      appearance: rivalAppearance,
      language: rivalStrategy.language,
    };
    return [
      { actorId: DuelSide.PLAYER.id, ...player },
      { actorId: DuelSide.RIVAL.id, ...rival },
    ];
  }
}
export class DuelOpening {
  private static readonly SEED = 7;
  constructor(private readonly attempt: DuelAttempt) {}
  record(): OpeningRecord {
    const state = new DuelArena().create(DuelOpening.SEED);
    const combatants = new DuelCombatants(this.attempt).list();
    return { state, combatants };
  }
}
export class DuelRun {
  private static readonly SEED = 7;
  private static readonly VERSION = 1;
  constructor(
    private readonly attempt: DuelAttempt,
    private readonly runtime: StrategyRuntime,
  ) {}
  async run(): Promise<Replay<DuelVerdict>> {
    const { opponent, onTurn } = this.attempt;
    const match = await new Match({
      initial: new DuelArena().create(DuelRun.SEED),
      deciders: this.deciders(),
      referee: new DuelReferee(),
      ...(onTurn ? { onTurn } : {}),
    }).run();
    const scenario = { id: `pit/${opponent.id}`, version: DuelRun.VERSION };
    const combatants = new DuelCombatants(this.attempt).list();
    return new ReplayBuilder({ scenario, seed: DuelRun.SEED, combatants, match }).build();
  }
  private deciders(): Map<string, Decider> {
    const { strategy, opponent } = this.attempt;
    return new Map([
      [DuelSide.PLAYER.id, new StrategyDecider(this.runtime, strategy)],
      [DuelSide.RIVAL.id, new StrategyDecider(this.runtime, opponent.strategy)],
    ]);
  }
}
