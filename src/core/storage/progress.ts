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

class KeyCollector {
  collect(map: ReadonlyMap<string, ReadonlySet<string>>): Set<string> {
    const allKeys = new Set<string>();
    for (const keys of map.values()) {
      for (const key of keys) {
        allKeys.add(key);
      }
    }
    return allKeys;
  }
}

class ProgressBookData {
  readonly _lessons: CompletedLessons;
  readonly _saved: SavedListener;
  readonly _collector = new KeyCollector();

  constructor(store: LocalStore, saved: SavedListener) {
    this._lessons = new CompletedLessons(store);
    this._saved = saved;
  }

  completed(): Promise<ReadonlySet<string>> {
    return this._lessons.read().then((map) => this._collector.collect(map));
  }

  completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this._lessons.completedByTrack();
  }

  async markCompleted(lesson: LessonVersion, language: LanguageId): Promise<boolean> {
    const stored = await this.adopt([CompletionKey.of(lesson, language).value()]);
    if (stored) {
      this._saved(ProgressKey.of(lesson).value());
    }
    return stored;
  }

  adopt(keys: readonly string[]): Promise<boolean> {
    return this._lessons.adopt(keys);
  }
}

export class ProgressBook {
  readonly _data: ProgressBookData;

  constructor(store: LocalStore, saved: SavedListener) {
    this._data = new ProgressBookData(store, saved);
  }

  completed(): Promise<ReadonlySet<string>> {
    return this._data.completed();
  }

  completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this._data.completedByTrack();
  }

  async markCompleted(lesson: LessonVersion, language: LanguageId): Promise<boolean> {
    return this._data.markCompleted(lesson, language);
  }

  adopt(keys: readonly string[]): Promise<boolean> {
    return this._data.adopt(keys);
  }
}
