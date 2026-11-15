import type { RunControls } from "../../../app/run/run-controls";
import type { Diagnostic } from "../../../core/contracts/decision";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import { DuelSide } from "../../../core/opponents/duel";
import { ReplayFrames } from "../../../core/replay/frames";
import type { Replay } from "../../../core/replay/record";
import EN from "../../../core/ui/locale/en.json";
import type { DuelAttempt } from "./duel-attempt";

export class Duel {
  constructor(
    private readonly run: RunControls<Replay<DuelVerdict>>,
    private readonly attempt: DuelAttempt,
  ) {}

  isRunning(): boolean {
    return this.run.isRunning();
  }

  replay(): Replay<DuelVerdict> | undefined {
    return this.run.result();
  }

  status(): string {
    const replay = this.replay();
    return replay === undefined ? this.run.status() : this.attempt.outcomeText(replay);
  }

  problem(): Diagnostic | undefined {
    const replay = this.replay();
    return replay === undefined
      ? undefined
      : ReplayFrames.of(replay).firstProblem(DuelSide.PLAYER.id);
  }

  start(): void {
    this.run.start(this.attempt.task(), EN.pit.running);
  }

  stop(): void {
    this.run.stop();
  }
}
