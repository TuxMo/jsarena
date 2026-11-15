import type { ArenaState } from "../../../core/contracts/state";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import { ReplayFrames } from "../../../core/replay/frames";
import type { Replay, ReplayFrame } from "../../../core/replay/record";

export class DuelReport {
  constructor(private readonly replay: Replay<DuelVerdict>) {}

  rounds(): number {
    const { turns } = this.replay;
    const last = turns.at(-1);
    return last?.round ?? 0;
  }

  finalState(): ArenaState {
    const frames = ReplayFrames.of(this.replay).all();
    return (frames[frames.length - 1] as ReplayFrame).state;
  }
}
