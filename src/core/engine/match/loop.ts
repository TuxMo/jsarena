import type { DecisionResult } from "../../contracts/decision";
import type { ArenaState } from "../../contracts/state";
import type { TurnRecord } from "../../contracts/turn";
import type { PlayerView } from "../../contracts/view";
import { ArenaReducer } from "../turn/reducer";
import { Roster } from "../turn/roster";
import { Turn } from "../turn/rules";
import { Perspective } from "../turn/view";
export interface Decider {
  decide(view: PlayerView): Promise<DecisionResult>;
}
export interface Referee<Verdict> {
  judge(state: ArenaState, turn: TurnRecord): Verdict | undefined;
  conclude(state: ArenaState): Verdict;
}
export type MatchSetup<Verdict> = {
  readonly initial: ArenaState;
  readonly deciders: ReadonlyMap<string, Decider>;
  readonly referee: Referee<Verdict>;
  readonly onTurn?: (turn: TurnRecord) => void;
};
export type MatchRecord<Verdict> = {
  readonly initial: ArenaState;
  readonly turns: readonly TurnRecord[];
  readonly final: ArenaState;
  readonly verdict: Verdict;
};
type Played<Verdict> = { readonly turns: readonly TurnRecord[]; readonly verdict?: Verdict };
class MatchProgress<Verdict> {
  constructor(
    private readonly state: ArenaState,
    private readonly played: Played<Verdict>,
  ) {}
  continuesInto(round: number): boolean {
    const { roundCap } = this.state.rules;
    return round <= roundCap && !this.isOver();
  }
  inRound(round: number): MatchProgress<Verdict> {
    return new MatchProgress({ ...this.state, round }, this.played);
  }
  order(): readonly string[] {
    return this.state.order;
  }
  awaits(actorId: string): boolean {
    return !this.isOver() && new Roster(this.state.actors).isActive(actorId);
  }
  viewFor(actorId: string): PlayerView {
    return Perspective.of(this.state, actorId).view();
  }
  turnFor(actorId: string, result: DecisionResult): TurnRecord {
    const events = Turn.of(this.state, actorId).resolve(result.decision);
    return { ...result, round: this.state.round, actorId, events };
  }
  applied(turn: TurnRecord): MatchProgress<Verdict> {
    const state = new ArenaReducer(this.state).applyAll(turn.events);
    return new MatchProgress(state, { ...this.played, turns: [...this.played.turns, turn] });
  }
  judged(referee: Referee<Verdict>, turn: TurnRecord): MatchProgress<Verdict> {
    const verdict = referee.judge(this.state, turn);
    const { turns } = this.played;
    return new MatchProgress(this.state, verdict === undefined ? { turns } : { turns, verdict });
  }
  record(initial: ArenaState, referee: Referee<Verdict>): MatchRecord<Verdict> {
    const { turns, verdict } = this.played;
    const concluded = verdict ?? referee.conclude(this.state);
    return { initial, turns, final: this.state, verdict: concluded };
  }
  private isOver(): boolean {
    return this.played.verdict !== undefined;
  }
}
export class Match<Verdict> {
  constructor(private readonly setup: MatchSetup<Verdict>) {}
  async run(): Promise<MatchRecord<Verdict>> {
    const { initial, referee } = this.setup;
    let progress = new MatchProgress<Verdict>(initial, { turns: [] });
    for (let round = 1; progress.continuesInto(round); round += 1) {
      progress = await this.playRound(progress.inRound(round));
    }
    return progress.record(initial, referee);
  }
  private async playRound(start: MatchProgress<Verdict>): Promise<MatchProgress<Verdict>> {
    let progress = start;
    for (const actorId of start.order()) {
      progress = await this.playTurn(progress, actorId);
    }
    return progress;
  }
  private async playTurn(
    progress: MatchProgress<Verdict>,
    actorId: string,
  ): Promise<MatchProgress<Verdict>> {
    if (!progress.awaits(actorId)) {
      return progress;
    }
    const result = await this.deciderFor(actorId).decide(progress.viewFor(actorId));
    return this.recorded(progress, progress.turnFor(actorId, result));
  }
  private recorded(progress: MatchProgress<Verdict>, turn: TurnRecord): MatchProgress<Verdict> {
    const applied = progress.applied(turn);
    this.setup.onTurn?.(turn);
    return applied.judged(this.setup.referee, turn);
  }
  private deciderFor(actorId: string): Decider {
    const { deciders } = this.setup;
    const decider = deciders.get(actorId);
    if (decider === undefined) {
      throw new RangeError(`No decider for actor "${actorId}"`);
    }
    return decider;
  }
}
