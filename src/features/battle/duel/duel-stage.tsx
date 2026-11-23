import { useMemo } from "react";
import { useMotion } from "../../../app/motion/use-motion";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import { DuelOpening } from "../../../core/opponents/duel";
import type { Opponent } from "../../../core/opponents/roster";
import type { Replay } from "../../../core/replay/record";
import type { Draft } from "../../../core/storage/draft";
import EN from "../../../core/ui/locale/en.json";
import { OpeningPreview } from "../../../core/ui/replay/opening/preview";
import { ReplayPlayer } from "../../../core/ui/replay/replay-player";
import { DuelNames } from "./names";

export type DuelStageProps = {
  readonly replay: Replay<DuelVerdict> | undefined;
  readonly opponent: Opponent;
  readonly draft: Draft;
};

export type DuelReplayProps = { readonly replay: Replay<DuelVerdict>; readonly opponent: Opponent };

export function DuelStage({ replay, opponent, draft }: DuelStageProps) {
  return (
    <section className="stage" aria-label={EN.pit.stage}>
      {replay === undefined ? (
        <DuelOpeningPreview draft={draft} opponent={opponent} />
      ) : (
        <DuelReplay replay={replay} opponent={opponent} />
      )}
    </section>
  );
}

export function DuelOpeningPreview({ draft, opponent }: Omit<DuelStageProps, "replay">) {
  const reduced = useMotion().isReduced();
  const opening = new DuelOpening({ opponent, ...draft }).record();
  const labels = new DuelNames(opponent).labels();
  return <OpeningPreview opening={opening} labels={labels} reducedMotion={reduced} />;
}

export function DuelReplay({ replay, opponent }: DuelReplayProps) {
  const reduced = useMotion().isReduced();
  const names = useMemo(() => new DuelNames(opponent), [opponent]);
  const labels = useMemo(() => names.labels(), [names]);
  const outcome = useMemo(() => names.outcome(replay), [names, replay]);
  return <ReplayPlayer replay={replay} labels={labels} reducedMotion={reduced} outcome={outcome} />;
}
