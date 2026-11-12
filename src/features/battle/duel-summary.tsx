import { EVENT_KINDS } from "../../core/contracts/event";
import type { ArenaState } from "../../core/contracts/state";
import type { DuelVerdict } from "../../core/engine/match/duel";
import { PLAYER_ID } from "../../core/opponents/duel";
import { type Replay, type ReplayFrame, replayFrames } from "../../core/replay/record";
import { EN } from "../../core/ui/locale/en";
import {
  describeDuelVerdict,
  describeEvent,
  languageOfCombatants,
  type NameOf,
  uiText,
} from "../../core/ui/text";

const REJECTED_KINDS: ReadonlySet<string> = new Set([
  EVENT_KINDS.moveBlocked,
  EVENT_KINDS.attackRejected,
  EVENT_KINDS.actionInvalid,
]);

export type DuelSummaryProps = { readonly replay: Replay<DuelVerdict>; readonly nameOf: NameOf };

type Counted = readonly [line: string, count: number];

export function DuelSummary({ replay, nameOf }: DuelSummaryProps) {
  return (
    <section className="duel-summary">
      <h2>{EN.pit.result}</h2>
      <p className="outcome">{describeDuelVerdict(replay.verdict, PLAYER_ID, nameOf)}</p>
      <p className="badge local">{EN.pit.local}</p>
      <p>{uiText(EN.pit.rounds, { rounds: roundsPlayed(replay) })}</p>
      <HealthSummary final={finalState(replay)} nameOf={nameOf} />
      <h3>{EN.pit.rejected}</h3>
      <RejectedActions lines={rejectedLines(replay, nameOf)} />
    </section>
  );
}

function HealthSummary({ final, nameOf }: { readonly final: ArenaState; readonly nameOf: NameOf }) {
  const maxHealth = final.rules.startingHealth;
  return (
    <ul className="health-summary">
      {final.actors.map((actor) => (
        <li key={actor.id}>
          {uiText(EN.pit.health, { name: nameOf(actor.id), health: actor.health, maxHealth })}
        </li>
      ))}
    </ul>
  );
}

function RejectedActions({ lines }: { readonly lines: readonly Counted[] }) {
  return lines.length === 0 ? (
    <p>{EN.pit.noRejected}</p>
  ) : (
    <ul className="rejected-actions">
      {lines.map(([line, count]) => (
        <li key={line}>{count > 1 ? uiText(EN.pit.repeated, { line, count }) : line}</li>
      ))}
    </ul>
  );
}

function roundsPlayed(replay: Replay<DuelVerdict>): number {
  return replay.turns.at(-1)?.round ?? 0;
}

function finalState(replay: Replay<DuelVerdict>): ArenaState {
  const frames = replayFrames(replay);
  return (frames[frames.length - 1] as ReplayFrame).state;
}

function rejectedLines(replay: Replay<DuelVerdict>, nameOf: NameOf): Counted[] {
  const languageOf = languageOfCombatants(replay.combatants);
  const lines = replay.turns
    .flatMap((turn) => turn.events)
    .filter((event) => event.actorId === PLAYER_ID && REJECTED_KINDS.has(event.kind))
    .map((event) => describeEvent(event, nameOf, languageOf));
  return countEach(lines);
}

function countEach(lines: readonly string[]): Counted[] {
  const counts = new Map<string, number>();
  for (const line of lines) {
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  return [...counts];
}
