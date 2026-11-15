import type { RefObject } from "react";
import type { TurnRecord } from "../contracts/turn";
import { LogMarker } from "../sandbox/log-book";
import EN from "./locale/en.json";
import type { EventDescriber } from "./text/events";
import { Template } from "./text/template";

export type Keyed<Item> = { readonly key: string; readonly item: Item };

export class KeyedList<Item> {
  constructor(
    private readonly items: readonly Item[],
    private readonly name: (item: Item) => string,
  ) {}

  keyed(): Keyed<Item>[] {
    const seen = new Map<string, number>();
    return this.items.map((item) => this.entry(item, seen));
  }

  private entry(item: Item, seen: Map<string, number>): Keyed<Item> {
    const name = this.name(item);
    const occurrence = (seen.get(name) ?? 0) + 1;
    seen.set(name, occurrence);
    return { key: `${name}#${occurrence}`, item };
  }
}

export class ConsoleLine {
  constructor(private readonly line: string) {}

  shown(): string {
    return LogMarker.TRUNCATED.matches(this.line) ? EN.log.truncated : this.line;
  }
}

export class ListEnd {
  constructor(
    private readonly list: RefObject<HTMLElement | null>,
    private readonly followed: RefObject<TurnRecord | undefined>,
  ) {}

  follow(turns: readonly TurnRecord[]): void {
    const latest = turns.at(-1);
    if (latest !== this.followed.current) {
      this.followed.current = latest;
      this.scrollToEnd();
    }
  }

  private scrollToEnd(): void {
    const element = this.list.current as HTMLElement;
    element.scrollTop = element.scrollHeight;
  }
}

export class TurnSummary {
  constructor(
    private readonly turns: readonly TurnRecord[],
    private readonly describer: EventDescriber,
  ) {}

  text(): string {
    const { round, events } = this.turns.at(-1) as TurnRecord;
    const lines = events.map((event) => this.describer.line(event));
    return new Template(EN.log.summary).fill({
      round: new Template(EN.log.round).fill({ round }),
      events: lines.join(" "),
    });
  }
}
