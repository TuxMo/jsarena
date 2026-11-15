import { DecisionKind, type Diagnostic } from "../contracts/decision";
import type { TurnRecord } from "../contracts/turn";
import { ArenaReducer } from "../engine/turn/reducer";
import type { Replay, ReplayFrame } from "./record";

export class ReplayFrames {
  private constructor(private readonly replay: Replay<unknown>) {}

  static of(replay: Replay<unknown>): ReplayFrames {
    return new ReplayFrames(replay);
  }

  all(): ReplayFrame[] {
    const frames = [this.opening()];
    for (const turn of this.replay.turns) {
      frames.push(this.following(frames, turn));
    }
    return frames;
  }

  firstProblem(actorId: string): Diagnostic | undefined {
    const { turns } = this.replay;
    const diagnostics = turns.flatMap((turn) => this.problemOf(turn, actorId));
    return diagnostics[0];
  }

  private opening(): ReplayFrame {
    const { initial, turns } = this.replay;
    const round = turns[0]?.round ?? initial.round;
    return { turn: undefined, state: { ...initial, round } };
  }

  private following(frames: readonly ReplayFrame[], turn: TurnRecord): ReplayFrame {
    const previous = frames[frames.length - 1] as ReplayFrame;
    const state = new ArenaReducer(previous.state).applyAll(turn.events);
    return { turn, state: { ...state, round: turn.round } };
  }

  private problemOf(turn: TurnRecord, actorId: string): Diagnostic[] {
    const { decision } = turn;
    const isProblem = turn.actorId === actorId && decision.kind !== DecisionKind.ACTION.name;
    return isProblem ? [decision.diagnostic] : [];
  }
}
