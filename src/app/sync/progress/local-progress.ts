import type { ProgressBook } from "../../../core/storage/progress";
import { Completions } from "./completions";
import type { LanguageSet } from "./language-set";
export class LocalProgress {
  readonly #book: ProgressBook;
  constructor(book: ProgressBook) {
    this.#book = book;
  }
  async keys(): Promise<readonly string[]> {
    return new Completions(await this.#book.completed()).lessonKeys();
  }
  async languages(key: string): Promise<LanguageSet> {
    return new Completions(await this.#book.completed()).languagesFor(key);
  }
  async adopt(key: string, languages: LanguageSet): Promise<void> {
    await this.#book.adopt(languages.completionKeys(key));
  }
}
