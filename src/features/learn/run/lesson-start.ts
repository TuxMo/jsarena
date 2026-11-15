import type { RunControls } from "../../../app/run/run-controls";
import type { ChallengeRun, FixtureResult } from "../../../core/challenges/evaluate";
import EN from "../../../core/ui/locale/en.json";
import type { FinishedRun } from "./finished-run";
import type { LessonEvaluation } from "./lesson-evaluation";
import type { LessonMemory } from "./lesson-memory";
export class LessonStart {
  constructor(
    private readonly evaluation: LessonEvaluation,
    private readonly memory: LessonMemory,
  ) {}
  start(run: RunControls<ChallengeRun>): void {
    this.memory.remember(this.evaluation.source());
    run.start(this.evaluation.task(), EN.learn.running);
  }
  isStale(): boolean {
    return this.memory.isStale(this.evaluation.source());
  }
  selected(finished: FinishedRun): FixtureResult | undefined {
    return this.memory.selected(finished);
  }
  select(run: ChallengeRun | undefined, fixtureId: string): void {
    this.memory.select(run, fixtureId);
  }
}
