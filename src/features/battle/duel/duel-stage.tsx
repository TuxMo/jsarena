import { useMemo } from "react";
import { useMotion } from "../../../app/motion/use-motion";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import type { Opponent } from "../../../core/opponents/roster";
import type { Replay } from "../../../core/replay/record";
import EN from "../../../core/ui/locale/en.json";
import { ReplayPlayer } from "../../../core/ui/replay/replay-player";
import { StagePlaceholder } from "../../../core/ui/stage-placeholder";
import { DuelNames } from "./names";

export type DuelStageProps = {
  readonly replay: Replay<DuelVerdict> | undefined;
  readonly opponent: Opponent;
};

export type DuelReplayProps = { readonly replay: Replay<DuelVerdict>; readonly opponent: Opponent };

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

export function DuelReplay({ replay, opponent }: DuelReplayProps) {
  const reduced = useMotion().isReduced();
  const names = useMemo(() => new DuelNames(opponent), [opponent]);
  const labels = useMemo(() => names.labels(), [names]);
  const outcome = useMemo(() => names.outcome(replay), [names, replay]);
  return <ReplayPlayer replay={replay} labels={labels} reducedMotion={reduced} outcome={outcome} />;
}
