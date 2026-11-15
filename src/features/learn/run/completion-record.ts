import type { Lesson } from "../../../core/challenges/catalog";
import type { ChallengeRun } from "../../../core/challenges/evaluate";
import type { ProgressBook } from "../../../core/storage/progress";
import { FinishedRun } from "./finished-run";
export class CompletionRecord {
  constructor(
    private readonly progress: ProgressBook,
    private readonly lesson: Lesson,
  ) {}
  record(finished: ChallengeRun | undefined): void {
    if (new FinishedRun(finished).passed()) {
      const { challenge, variant } = this.lesson;
      void this.progress.markCompleted(challenge, variant.language);
    }
  }
}
