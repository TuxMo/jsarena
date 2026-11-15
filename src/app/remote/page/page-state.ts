import type { Outcome } from "../../api/outcome";
import { Failed, Pending, Ready, type Remote } from "../remote";
import { Collected, type Page } from "./collected";
export type ReadPage<Raw, Item> = (raw: Raw) => Page<Raw, Item>;
export class PageState<Raw, Item> {
  readonly #collected: Collected<Raw, Item>;
  readonly #remote: Remote<undefined>;
  constructor(collected: Collected<Raw, Item>, remote: Remote<undefined>) {
    this.#collected = collected;
    this.#remote = remote;
  }
  static first<Raw, Item>(): PageState<Raw, Item> {
    return new PageState(Collected.empty<Raw, Item>(), new Pending());
  }
  collected(): Collected<Raw, Item> {
    return this.#collected;
  }
  remote(): Remote<undefined> {
    return this.#remote;
  }
  waiting(): PageState<Raw, Item> {
    return new PageState(this.#collected, new Pending());
  }
  settled(
    outcome: Outcome<Raw>,
    requested: string | undefined,
    read: ReadPage<Raw, Item>,
  ): PageState<Raw, Item> {
    if (!outcome.isDelivered()) {
      return new PageState(this.#collected, new Failed(outcome.failure()));
    }
    const collected = this.#collected.with(read(outcome.value()), requested);
    return new PageState(collected, new Ready(undefined));
  }
}
