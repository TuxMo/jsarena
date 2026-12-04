import { useMemo } from "react";
import type { DuelVerdict } from "../../core/engine/match/duel";
import type { Opponent } from "../../core/opponents/roster";
import type { Replay } from "../../core/replay/record";
import { EventLog } from "../../core/ui/event-log";
import EN from "../../core/ui/locale/en.json";
import { CombatantLanguages } from "../../core/ui/text/languages";
import { DuelSummary } from "./duel/duel-summary";
import { DuelNames } from "./duel/names";

export type BattleResultsProps = {
  readonly replay: Replay<DuelVerdict> | undefined;
  readonly opponent: Opponent;
};

export function BattleResults({ replay, opponent }: BattleResultsProps) {
  const names = useMemo(() => new DuelNames(opponent), [opponent]);
  return replay === undefined ? (
    <p>{EN.drawer.noResults}</p>
  ) : (
    <FinishedBattleResults replay={replay} names={names} />
  );
}

export function FinishedBattleResults({
  replay,
  names,
}: {
  readonly replay: Replay<DuelVerdict>;
  readonly names: DuelNames;
}) {
  const languages = useMemo(() => new CombatantLanguages(replay.combatants), [replay]);
  return (
    <>
      <DuelSummary replay={replay} nameOf={(actorId) => names.nameOf(actorId)} />
      <EventLog
        turns={replay.turns}
        nameOf={(actorId) => names.nameOf(actorId)}
        languageOf={languages}
        announce={false}
      />
    </>
  );
}
