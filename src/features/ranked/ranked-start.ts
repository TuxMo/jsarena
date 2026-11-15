import type { RunControls } from "../../app/run/run-controls";
import EN from "../../core/ui/locale/en.json";
import type { RankedAttempt, RankedChallenge } from "./duel/challenge";
import type { ChallengeOutcome } from "./duel/outcome";
export class RankedStart {
  constructor(
    private readonly run: RunControls<ChallengeOutcome>,
    private readonly challenge: RankedChallenge,
  ) {}
  startLabel(): string {
    return this.run.result() === undefined ? EN.ranked.start : EN.ranked.retry;
  }
  start(attempt: RankedAttempt): void {
    this.run.start((report) => this.challenge.play(attempt, report), EN.ranked.creating);
  }
}
