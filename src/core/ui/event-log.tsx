import { memo, useEffect, useRef } from "react";
import type { TurnRecord } from "../contracts/turn";
import { LOG_TRUNCATION_MARKER } from "../sandbox/limits";
import { EN } from "./locale/en";
import { describeEvent, type LanguageOf, logLine, type NameOf, uiText } from "./text";

export type EventLogProps = {
  readonly turns: readonly TurnRecord[];
  readonly nameOf: NameOf;
  readonly languageOf: LanguageOf;
  readonly announce?: boolean;
};

type Keyed<Item> = { readonly key: string; readonly item: Item };

type TurnProps = Omit<EventLogProps, "turns" | "announce"> & {
  readonly turn: TurnRecord;
  readonly latest: boolean;
};

export const EventLog = memo(function EventLog(props: EventLogProps) {
  return props.turns.length === 0 ? (
    <p className="event-log event-log-empty">{EN.log.notStarted}</p>
  ) : (
    <TurnList {...props} />
  );
});

function TurnList({ turns, nameOf, languageOf, announce = true }: EventLogProps) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => scrollToEnd(list.current as HTMLOListElement));
  const latest = turns.at(-1) as TurnRecord;
  return (
    <>
      <ol className="event-log" aria-label={EN.log.label} ref={list}>
        {turns.map((turn) => (
          <TurnEntry
            key={`${turn.round}-${turn.actorId}`}
            turn={turn}
            latest={turn === latest}
            nameOf={nameOf}
            languageOf={languageOf}
          />
        ))}
      </ol>
      <p className="visually-hidden" aria-live="polite">
        {announce ? turnSummary(latest, nameOf, languageOf) : ""}
      </p>
    </>
  );
}

function TurnEntry({ turn, latest, nameOf, languageOf }: TurnProps) {
  return (
    <li aria-current={latest ? "step" : undefined}>
      <strong>{uiText(EN.log.round, { round: turn.round })}</strong>
      {keyed(turn.events, (event) => event.kind).map(({ key, item }) => (
        <span key={key} className="event-line">
          {describeEvent(item, nameOf, languageOf)}
        </span>
      ))}
      {keyed(turn.logs, (line) => line).map(({ key, item }) => (
        <span key={key} className="console-line">
          {logLine(shownLine(item), languageOf(turn.actorId))}
        </span>
      ))}
    </li>
  );
}

function turnSummary(turn: TurnRecord, nameOf: NameOf, languageOf: LanguageOf): string {
  const events = turn.events.map((event) => describeEvent(event, nameOf, languageOf)).join(" ");
  return uiText(EN.log.summary, { round: uiText(EN.log.round, { round: turn.round }), events });
}

function scrollToEnd(element: HTMLElement): void {
  element.scrollTop = element.scrollHeight;
}

function shownLine(line: string): string {
  return line === LOG_TRUNCATION_MARKER ? EN.log.truncated : line;
}

function keyed<Item>(items: readonly Item[], name: (item: Item) => string): Keyed<Item>[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const occurrence = (seen.get(name(item)) ?? 0) + 1;
    seen.set(name(item), occurrence);
    return { key: `${name(item)}#${occurrence}`, item };
  });
}
