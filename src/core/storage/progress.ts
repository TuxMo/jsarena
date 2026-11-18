import type { LanguageId } from "../contracts/strategy";
import { ProgressKey } from "../versions/progress-key";
import { CompletedLessons } from "./completed-lessons";
import type { LocalStore } from "./local-store";
import type { SavedListener } from "./saved-listener";

export type LessonVersion = { readonly id: string; readonly version: number };

export class CompletionKey {
  private constructor(private readonly text: string) {}
  static of(lesson: LessonVersion, language: LanguageId): CompletionKey {
    return new CompletionKey(`${lesson.id}@${lesson.version}:${language}`);
  }
  value(): string {
    return this.text;
  }
}

class ProgressBookData {
  readonly #lessons: CompletedLessons;
  readonly #saved: SavedListener;

  constructor(store: LocalStore, saved: SavedListener) {
    this.#lessons = new CompletedLessons(store);
    this.#saved = saved;
  }

  completed(): Promise<ReadonlySet<string>> {
    return this.#lessons.read().then(this.collectAllKeys);
  }

  private collectAllKeys(map: ReadonlyMap<string, ReadonlySet<string>>): Set<string> {
    const allKeys = new Set<string>();
    for (const keys of map.values()) {
      for (const key of keys) {
        allKeys.add(key);
      }
    }
    return allKeys;
  }

  completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this.#lessons.completedByTrack();
  }

  async markCompleted(lesson: LessonVersion, language: LanguageId): Promise<boolean> {
    const stored = await this.adopt([CompletionKey.of(lesson, language).value()]);
    if (stored) {
      this.#saved(ProgressKey.of(lesson).value());
    }
    return stored;
  }

  adopt(keys: readonly string[]): Promise<boolean> {
    return this.#lessons.adopt(keys);
  }
}

export class ProgressBook {
  readonly #data: ProgressBookData;

  constructor(store: LocalStore, saved: SavedListener) {
    this.#data = new ProgressBookData(store, saved);
  }

  completed(): Promise<ReadonlySet<string>> {
    return this.#data.completed();
  }

  completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this.#data.completedByTrack();
  }

  async markCompleted(lesson: LessonVersion, language: LanguageId): Promise<boolean> {
    return this.#data.markCompleted(lesson, language);
  }

  adopt(keys: readonly string[]): Promise<boolean> {
    return this.#data.adopt(keys);
  }
}
