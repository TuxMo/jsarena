import { useMemo } from "react";
import type { DuelVerdict } from "../../core/engine/match/duel";
import type { Opponent } from "../../core/opponents/roster";
import type { Replay } from "../../core/replay/record";
import EN from "../../core/ui/locale/en.json";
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
    <DuelSummary replay={replay} nameOf={(actorId) => names.nameOf(actorId)} />
  );
}
