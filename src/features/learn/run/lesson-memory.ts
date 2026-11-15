import type { ChallengeRun, FixtureResult } from "../../../core/challenges/evaluate";
import type { FinishedRun } from "./finished-run";
import { FixtureChoice } from "./fixture-choice";
export class RanSource {
  static readonly NONE = new RanSource(undefined);
  static of(source: string): RanSource {
    return new RanSource(source);
  }
  private constructor(private readonly source: string | undefined) {}
  isStale(current: string): boolean {
    return this.source !== current;
  }
}
export class LessonRecall {
  static readonly NONE = new LessonRecall(RanSource.NONE, FixtureChoice.NONE);
  private constructor(
    private readonly ran: RanSource,
    private readonly choice: FixtureChoice,
  ) {}
  remembered(source: string): LessonRecall {
    return new LessonRecall(RanSource.of(source), this.choice);
  }
  chosen(run: ChallengeRun | undefined, fixtureId: string): LessonRecall {
    return new LessonRecall(this.ran, FixtureChoice.of(run, fixtureId));
  }
  isStale(current: string): boolean {
    return this.ran.isStale(current);
  }
  selected(finished: FinishedRun): FixtureResult | undefined {
    return finished.result(this.choice.idFor(finished));
  }
}
export class LessonMemory {
  constructor(
    private readonly recall: LessonRecall,
    private readonly change: (next: LessonRecall) => void,
  ) {}
  remember(source: string): void {
    this.change(this.recall.remembered(source));
  }
  select(run: ChallengeRun | undefined, fixtureId: string): void {
    this.change(this.recall.chosen(run, fixtureId));
  }
  isStale(current: string): boolean {
    return this.recall.isStale(current);
  }
  selected(finished: FinishedRun): FixtureResult | undefined {
    return this.recall.selected(finished);
  }
}
