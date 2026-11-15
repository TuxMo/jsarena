import { useEffect, useRef } from "react";
import type { ArenaEvent } from "../contracts/event";
import type { TurnRecord } from "../contracts/turn";
import EN from "./locale/en.json";
import { EventDescriber, type NameOf } from "./text/events";
import { type LanguageOf, LanguageText } from "./text/languages";
import { Template } from "./text/template";
import { ConsoleLine, KeyedList, ListEnd, TurnSummary } from "./turn-log";

export type EventLogProps = {
  readonly turns: readonly TurnRecord[];
  readonly nameOf: NameOf;
  readonly languageOf: LanguageOf;
  readonly announce?: boolean;
};

export type TurnEntryProps = {
  readonly turn: TurnRecord;
  readonly latest: boolean;
  readonly describer: EventDescriber;
  readonly languageOf: LanguageOf;
};

export function EventLog(props: EventLogProps) {
  return props.turns.length === 0 ? (
    <p className="event-log event-log-empty">{EN.log.notStarted}</p>
  ) : (
    <TurnList {...props} />
  );
}

export function TurnList({ turns, nameOf, languageOf, announce = true }: EventLogProps) {
  const list = useRef<HTMLOListElement>(null);
  const followed = useRef<TurnRecord | undefined>(undefined);
  useEffect(() => new ListEnd(list, followed).follow(turns));
  const describer = new EventDescriber(nameOf, languageOf);
  return (
    <>
      <ol className="event-log" aria-label={EN.log.label} ref={list}>
        {turns.map((turn) => (
          <TurnEntry
            key={`${turn.round}-${turn.actorId}`}
            turn={turn}
            latest={turn === turns.at(-1)}
            describer={describer}
            languageOf={languageOf}
          />
        ))}
      </ol>
      <p className="visually-hidden" aria-live="polite">
        {announce ? new TurnSummary(turns, describer).text() : ""}
      </p>
    </>
  );
}

export function TurnEntry({ turn, latest, describer, languageOf }: TurnEntryProps) {
  return (
    <li aria-current={latest ? "step" : undefined}>
      <strong>{new Template(EN.log.round).fill({ round: turn.round })}</strong>
      <TurnEvents events={turn.events} describer={describer} />
      <TurnConsole turn={turn} languageOf={languageOf} />
    </li>
  );
}

export function TurnEvents({
  events,
  describer,
}: {
  readonly events: readonly ArenaEvent[];
  readonly describer: EventDescriber;
}) {
  const entries = new KeyedList(events, (event) => event.kind).keyed();
  return (
    <>
      {entries.map(({ key, item }) => (
        <span key={key} className="event-line">
          {describer.line(item)}
        </span>
      ))}
    </>
  );
}

export function TurnConsole({
  turn,
  languageOf,
}: {
  readonly turn: TurnRecord;
  readonly languageOf: LanguageOf;
}) {
  const language = new LanguageText(languageOf.of(turn.actorId));
  const entries = new KeyedList(turn.logs, (line) => line).keyed();
  return (
    <>
      {entries.map(({ key, item }) => (
        <span key={key} className="console-line">
          {language.logLine(new ConsoleLine(item).shown())}
        </span>
      ))}
    </>
  );
}
