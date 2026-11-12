import { useMemo } from "react";
import type { Stage } from "../../renderer/arena-scene";
import { type Presentation, presentFrame } from "../../renderer/presentation";
import type { Replay, ReplayFrame } from "../../replay/record";
import { EventLog } from "../event-log";
import { EN } from "../locale/en";
import { languageOfCombatants, uiText } from "../text";
import { ArenaCanvas } from "./arena-canvas";
import { animationMilliseconds, lastIndex, type Playback } from "./playback";
import { ReplayControls } from "./replay-controls";
import { usePlayback } from "./use-playback";

export type ReplayOutcome = { readonly winnerId: string | undefined; readonly text: string };

export type ReplayPlayerProps = {
  readonly replay: Replay<unknown>;
  readonly labels: ReadonlyMap<string, string>;
  readonly reducedMotion: boolean;
  readonly outcome: ReplayOutcome;
  readonly autoPlay?: boolean;
};

export function ReplayPlayer(props: ReplayPlayerProps) {
  const { replay, labels, reducedMotion, outcome } = props;
  const [playback, dispatch] = usePlayback(replay, props.autoPlay ?? !reducedMotion);
  const stage = useStage(playback.replay);
  const presentation = usePresentation(playback, labels, outcome);
  return (
    <section className="replay">
      <ArenaCanvas
        stage={stage}
        presentation={presentation}
        reducedMotion={reducedMotion}
        durationMilliseconds={animationMilliseconds(playback.speed)}
      />
      <ReplayControls playback={playback} dispatch={dispatch} />
      <ReplayPosition playback={playback} outcome={outcome} />
      <ReplayLog playback={playback} labels={labels} />
    </section>
  );
}

function ReplayLog({
  playback,
  labels,
}: {
  readonly playback: Playback;
  readonly labels: ReadonlyMap<string, string>;
}) {
  const { replay, index, playing } = playback;
  const turns = useMemo(() => replay.turns.slice(0, index), [replay, index]);
  const nameOf = useMemo(() => (id: string) => labels.get(id) ?? id, [labels]);
  const languageOf = useMemo(() => languageOfCombatants(replay.combatants), [replay]);
  return <EventLog turns={turns} nameOf={nameOf} languageOf={languageOf} announce={!playing} />;
}

function ReplayPosition({
  playback,
  outcome,
}: {
  readonly playback: Playback;
  readonly outcome: ReplayOutcome;
}) {
  const last = lastIndex(playback);
  return (
    <>
      <p className="replay-position">
        {uiText(EN.replay.position, { index: playback.index, total: last })}
      </p>
      <p className="replay-outcome" aria-live="polite">
        {playback.index === last ? outcome.text : ""}
      </p>
    </>
  );
}

function useStage(replay: Replay<unknown>): Stage {
  return useMemo(() => ({ board: replay.initial.board, combatants: replay.combatants }), [replay]);
}

function usePresentation(
  playback: Playback,
  labels: ReadonlyMap<string, string>,
  outcome: ReplayOutcome,
): Presentation {
  const { replay, frames, index } = playback;
  const frame = frames[index] as ReplayFrame;
  const atEnd = index === lastIndex(playback);
  return useMemo(
    () =>
      presentFrame({ frame, combatants: replay.combatants, labels, ...(atEnd ? { outcome } : {}) }),
    [frame, replay, labels, atEnd, outcome],
  );
}
