import type { Challenge } from "../../../core/challenges/types";
import { Language } from "../../../core/contracts/strategy";
import { CompletionKey, type ProgressBook } from "../../../core/storage/progress";
import { Course } from "./course";
export class CourseProgress {
  constructor(private readonly completed: ReadonlySet<string>) {}
  isDone(challenge: Challenge): boolean {
    return this.completed.has(this.keyOf(challenge));
  }
  doneCount(): number {
    return Course.STANDARD.where((challenge) => this.isDone(challenge)).length;
  }
  next(): Challenge | undefined {
    return Course.STANDARD.firstWhere((challenge) => !this.isDone(challenge));
  }
  withPassed(challengeId: string): CourseProgress {
    const passed = Course.STANDARD.where((challenge) => challenge.id === challengeId);
    const keys = passed.map((challenge) => this.keyOf(challenge));
    return new CourseProgress(new Set([...this.completed, ...keys]));
  }
  private keyOf(challenge: Challenge): string {
    return CompletionKey.of(challenge, Language.JAVASCRIPT.name).value();
  }
}
export class CompletionLoader {
  constructor(private readonly progress: ProgressBook) {}
  start(deliver: (completed: ReadonlySet<string>) => void): void {
    const completed = this.progress.completed();
    void completed.then(deliver);
  }
}
