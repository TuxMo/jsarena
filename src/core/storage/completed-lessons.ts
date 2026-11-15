import { ProgressSchema } from "../versions/progress-entry";
import type { LocalStore } from "./local-store";
import { SchemaRecordShape } from "./shapes/schema-record";
import { Chain } from "./sync/chain";
export class CompletedLessons {
  private static readonly KEY = "progress";
  readonly #store: LocalStore;
  readonly #chain = new Chain();
  constructor(store: LocalStore) {
    this.#store = store;
  }
  async read(): Promise<ReadonlySet<string>> {
    const shape = new SchemaRecordShape(ProgressSchema.CURRENT.version());
    const completed = shape.field(await this.#store.read(CompletedLessons.KEY), "completed");
    const keys = Array.isArray(completed) ? completed : [];
    return new Set(keys.filter((key): key is string => typeof key === "string"));
  }
  adopt(keys: readonly string[]): Promise<boolean> {
    return this.#chain.run(() => this.#record(keys));
  }
  async #record(keys: readonly string[]): Promise<boolean> {
    const completed = new Set([...(await this.read()), ...keys]);
    return this.#store.write(CompletedLessons.KEY, {
      schemaVersion: ProgressSchema.CURRENT.version(),
      completed: [...completed],
    });
  }
}
