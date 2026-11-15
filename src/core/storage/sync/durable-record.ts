import type { LocalStore } from "../local-store";

export type RecordSpec<Value> = {
  readonly store: LocalStore;
  readonly key: string;
  readonly parse: (raw: unknown) => Value | undefined;
  readonly empty: Value;
};

export class DurableRecord<Value> {
  readonly #spec: RecordSpec<Value>;
  #unsaved: Value | undefined;

  constructor(spec: RecordSpec<Value>) {
    this.#spec = spec;
  }

  async read(): Promise<Value> {
    const { store, key, parse, empty } = this.#spec;
    return this.#unsaved ?? parse(await store.read(key)) ?? empty;
  }

  async write(value: Value): Promise<boolean> {
    const { store, key } = this.#spec;
    const saved = await store.write(key, value);
    this.#unsaved = saved ? undefined : value;
    return saved;
  }
}
