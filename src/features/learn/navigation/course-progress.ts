import { CHALLENGES } from "../../../core/challenges/catalog";
import type { Challenge } from "../../../core/challenges/types";
import { DEFAULT_LANGUAGE } from "../../../core/contracts/strategy";
import { completionKey } from "../../../core/storage/progress";

export class CourseProgress {
  readonly #completed: ReadonlySet<string>;

  constructor(completed: ReadonlySet<string>) {
    this.#completed = completed;
  }

  isDone(challenge: Challenge): boolean {
    return this.#completed.has(completionKey(challenge, DEFAULT_LANGUAGE));
  }

  doneCount(): number {
    return CHALLENGES.filter((challenge) => this.isDone(challenge)).length;
  }

  next(): Challenge | undefined {
    return CHALLENGES.find((challenge) => !this.isDone(challenge));
  }

  withPassed(challengeId: string): CourseProgress {
    const passed = CHALLENGES.filter((challenge) => challenge.id === challengeId);
    const keys = passed.map((challenge) => completionKey(challenge, DEFAULT_LANGUAGE));
    return new CourseProgress(new Set([...this.#completed, ...keys]));
  }
}
