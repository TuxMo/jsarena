import type { RunControls } from "../../../app/run/run-controls";
import type { ChallengeRun, FixtureResult } from "../../../core/challenges/evaluate";
import { Hero } from "../../../core/challenges/objectives";
import type { Diagnostic } from "../../../core/contracts/decision";
import { ReplayFrames } from "../../../core/replay/frames";
import { FinishedRun } from "./finished-run";
import type { LessonStart } from "./lesson-start";
export class LessonRun {
  constructor(
    private readonly run: RunControls<ChallengeRun>,
    private readonly lessonStart: LessonStart,
  ) {}
  isRunning(): boolean {
    return this.run.isRunning();
  }
  status(): string {
    return this.finishedRun().statusOr(this.run.status());
  }
  finished(): ChallengeRun | undefined {
    return this.run.result();
  }
  selected(): FixtureResult | undefined {
    return this.lessonStart.selected(this.finishedRun());
  }
  hasResults(): boolean {
    return this.finishedRun().exists();
  }
  isStale(): boolean {
    return this.hasResults() && this.lessonStart.isStale();
  }
  showsCompletion(): boolean {
    return this.finishedRun().passed() && !this.isStale();
  }
  passed(): boolean {
    return this.finishedRun().passed();
  }
  problem(): Diagnostic | undefined {
    const selected = this.selected();
    return selected && ReplayFrames.of(selected.replay).firstProblem(Hero.ACTOR.id);
  }
  select(fixtureId: string): void {
    this.lessonStart.select(this.run.result(), fixtureId);
  }
  start(): void {
    this.lessonStart.start(this.run);
  }
  stop(): void {
    this.run.stop();
  }
  private finishedRun(): FinishedRun {
    return new FinishedRun(this.run.result());
  }
}
