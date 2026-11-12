import { useMemo } from "react";
import { useMotion } from "../../app/settings";
import type { DuelVerdict } from "../../core/engine/match/duel";
import { PLAYER_ID, RIVAL_ID } from "../../core/opponents/duel";
import type { Opponent } from "../../core/opponents/roster";
import type { Replay } from "../../core/replay/record";
import { EN } from "../../core/ui/locale/en";
import { ReplayPlayer } from "../../core/ui/replay/replay-player";
import { StagePlaceholder } from "../../core/ui/stage-placeholder";
import { DuelSummary } from "./duel-summary";
import { duelNameOf, duelOutcomeText } from "./use-duel";

export type DuelStageProps = {
  readonly replay: Replay<DuelVerdict> | undefined;
  readonly opponent: Opponent;
};

type DuelReplayProps = { readonly replay: Replay<DuelVerdict>; readonly opponent: Opponent };

export function DuelStage({ replay, opponent }: DuelStageProps) {
  return (
    <section className="stage" aria-label={EN.pit.stage}>
      {replay === undefined ? (
        <StagePlaceholder />
      ) : (
        <DuelReplay replay={replay} opponent={opponent} />
      )}
    </section>
  );
}

function DuelReplay({ replay, opponent }: DuelReplayProps) {
  const { reduced } = useMotion();
  const labels = useMemo(() => duelLabels(opponent), [opponent]);
  const nameOf = useMemo(() => duelNameOf(opponent), [opponent]);
  const outcome = useMemo(
    () => ({ winnerId: replay.verdict.winnerId, text: duelOutcomeText(replay, opponent) }),
    [replay, opponent],
  );
  return (
    <>
      <ReplayPlayer replay={replay} labels={labels} reducedMotion={reduced} outcome={outcome} />
      <DuelSummary replay={replay} nameOf={nameOf} />
    </>
  );
}

function duelLabels(opponent: Opponent): ReadonlyMap<string, string> {
  return new Map([
    [PLAYER_ID, EN.pit.you],
    [RIVAL_ID, opponent.shortName],
  ]);
}
