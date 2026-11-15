export class Deferred<Value> {
  readonly #load: () => Promise<Value>;
  #loading: Promise<Value> | undefined;
  constructor(load: () => Promise<Value>) {
    this.#load = load;
  }
  use<Answer>(work: (value: Value) => Answer | Promise<Answer>): Promise<Answer> {
    this.#loading ??= this.#attempt();
    return this.#loading.then(work);
  }
  whenLoaded<Answer>(
    work: (value: Value) => Answer | Promise<Answer>,
  ): Promise<Answer | undefined> {
    return this.#loading?.then(work, () => undefined) ?? Promise.resolve(undefined);
  }
  #attempt(): Promise<Value> {
    return this.#load().catch((reason: unknown) => {
      this.#loading = undefined;
      throw reason;
    });
  }
}
