export type Page<Raw, Item> = {
  readonly raw: Raw;
  readonly items: readonly Item[];
  readonly next: string | undefined;
};
export class Collected<Raw, Item> {
  readonly #items: readonly Item[];
  readonly #last: Page<Raw, Item> | undefined;
  private constructor(items: readonly Item[], last: Page<Raw, Item> | undefined) {
    this.#items = items;
    this.#last = last;
  }
  static empty<Raw, Item>(): Collected<Raw, Item> {
    return new Collected<Raw, Item>([], undefined);
  }
  items(): readonly Item[] {
    return this.#items;
  }
  latest(): Raw | undefined {
    return this.#last?.raw;
  }
  next(): string | undefined {
    return this.#last?.next;
  }
  with(page: Page<Raw, Item>, requested: string | undefined): Collected<Raw, Item> {
    const kept = requested === undefined ? [] : this.#items;
    return new Collected([...kept, ...page.items], page);
  }
}
