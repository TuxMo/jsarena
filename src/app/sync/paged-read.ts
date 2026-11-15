export type Page<Item> = {
  readonly items: readonly Item[];
  readonly next: string | undefined;
};
export type ReadPage<Item> = (cursor: string | undefined) => Promise<Page<Item>>;
export class PagedRead<Item> implements AsyncIterable<Item> {
  readonly #read: ReadPage<Item>;
  constructor(read: ReadPage<Item>) {
    this.#read = read;
  }
  async all(): Promise<readonly Item[]> {
    const items: Item[] = [];
    for await (const item of this) {
      items.push(item);
    }
    return items;
  }
  async *[Symbol.asyncIterator](): AsyncGenerator<Item> {
    yield* this.#from(undefined);
  }
  async *#from(cursor: string | undefined): AsyncGenerator<Item> {
    const page = await this.#read(cursor);
    yield* page.items;
    if (page.next !== undefined) {
      yield* this.#from(page.next);
    }
  }
}
