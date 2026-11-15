import type { RunTask } from "../../../app/run/run-launch";
import type { Lesson } from "../../../core/challenges/catalog";
import {
  type ChallengeAttempt,
  ChallengeEvaluation,
  type ChallengeRun,
} from "../../../core/challenges/evaluate";
import type { StrategyRuntime } from "../../../core/sandbox/strategy";
import type { Draft } from "../../../core/storage/draft";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
export class Tally {
  constructor(private count = 0) {}
  next(): number {
    this.count += 1;
    return this.count;
  }
}
export class FixtureProgress {
  constructor(
    private readonly total: number,
    private readonly tally: Tally,
  ) {}
  reporter(report: (progress: string) => void): () => void {
    return () => report(this.line());
  }
  private line(): string {
    return new Template(EN.learn.progress).fill({ done: this.tally.next(), total: this.total });
  }
}
export class LessonAttempt {
  constructor(
    private readonly lesson: Lesson,
    private readonly draft: Draft,
  ) {}
  source(): string {
    const { strategy } = this.draft;
    return strategy.source;
  }
  challengeAttempt(report: (progress: string) => void): ChallengeAttempt {
    const { challenge } = this.lesson;
    const { strategy, appearance } = this.draft;
    const onFixture = this.progress().reporter(report);
    return { challenge, strategy, appearance, onFixture };
  }
  private progress(): FixtureProgress {
    const { fixtures } = this.lesson.challenge;
    return new FixtureProgress(fixtures.length, new Tally());
  }
}
export class LessonEvaluation {
  constructor(
    private readonly attempt: LessonAttempt,
    private readonly runtimes: StrategyRuntime,
  ) {}
  source(): string {
    return this.attempt.source();
  }
  task(): RunTask<ChallengeRun> {
    return (report) => this.run(report);
  }
  private run(report: (progress: string) => void): Promise<ChallengeRun> {
    const attempt = this.attempt.challengeAttempt(report);
    return new ChallengeEvaluation(attempt, this.runtimes).run();
  }
}
