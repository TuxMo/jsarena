import type { LanguageId } from "../contracts/strategy";
import type { LocalStore } from "./local-store";
import { isRecord } from "./validation";

const PROGRESS_KEY = "progress";
const PROGRESS_SCHEMA_VERSION = 2;

export type LessonVersion = { readonly id: string; readonly version: number };

export function completionKey(lesson: LessonVersion, language: LanguageId): string {
  return `${lesson.id}@${lesson.version}:${language}`;
}

export class ProgressBook {
  readonly #store: LocalStore;
  #writes: Promise<boolean> = Promise.resolve(true);

  constructor(store: LocalStore) {
    this.#store = store;
  }

  async completed(): Promise<ReadonlySet<string>> {
    const record = await this.#store.read(PROGRESS_KEY);
    const current =
      isRecord(record) &&
      record.schemaVersion === PROGRESS_SCHEMA_VERSION &&
      Array.isArray(record.completed);
    const keys = current ? (record.completed as unknown[]) : [];
    return new Set(keys.filter((key): key is string => typeof key === "string"));
  }

  markCompleted(lesson: LessonVersion, language: LanguageId): Promise<boolean> {
    this.#writes = this.#writes.then(() => this.#record(completionKey(lesson, language)));
    return this.#writes;
  }

  async #record(key: string): Promise<boolean> {
    const completed = new Set(await this.completed()).add(key);
    return this.#store.write(PROGRESS_KEY, {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      completed: [...completed],
    });
  }
}
