import { useMemo } from "react";
import type { Stage } from "../../renderer/arena-scene";
import type { Presentation } from "../../renderer/presentation";
import type { Replay } from "../../replay/record";
import { EventLog } from "../event-log";
import EN from "../locale/en.json";
import { Template } from "../text/template";
import { ArenaCanvas } from "./arena-canvas";
import type { Film, Playback } from "./playback";
import { ReplayControls, type ReplayLaunch } from "./replay-controls";
import { usePlayback } from "./use-playback";

export type ReplayOutcome = { readonly winnerId: string | undefined; readonly text: string };

export type ReplayPlayerProps = {
  readonly replay: Replay<unknown>;
  readonly labels: ReadonlyMap<string, string>;
  readonly reducedMotion: boolean;
  readonly outcome: ReplayOutcome;
  readonly autoPlay?: boolean;
  readonly launch?: ReplayLaunch;
};

export type PlaybackLabels = {
  readonly playback: Playback;
  readonly labels: ReadonlyMap<string, string>;
};

export function ReplayPlayer(props: ReplayPlayerProps) {
  const { replay, labels, reducedMotion, outcome } = props;
  const [playback, dispatch] = usePlayback(replay, props.autoPlay ?? !reducedMotion);
  return (
    <section className="replay">
      <ReplayArena
        playback={playback}
        labels={labels}
        reducedMotion={reducedMotion}
        outcome={outcome}
      />
      <ReplayControls playback={playback} dispatch={dispatch} launch={props.launch} />
      <ReplayPosition playback={playback} outcome={outcome} />
      <ReplayLog playback={playback} labels={labels} />
    </section>
  );
}

export function ReplayArena({
  playback,
  labels,
  reducedMotion,
  outcome,
}: PlaybackLabels & { readonly reducedMotion: boolean; readonly outcome: ReplayOutcome }) {
  const stage = useStage(playback.film);
  const presentation = usePresentation(playback, labels, outcome);
  const speed = playback.speed();
  return (
    <ArenaCanvas
      stage={stage}
      presentation={presentation}
      reducedMotion={reducedMotion}
      durationMilliseconds={speed.animationMilliseconds()}
    />
  );
}

export function ReplayLog({ playback, labels }: PlaybackLabels) {
  const { film, position } = playback;
  const turns = useMemo(() => film.turnsBefore(position.index), [film, position.index]);
  const nameOf = useMemo(() => (id: string) => labels.get(id) ?? id, [labels]);
  const languageOf = useMemo(() => film.languages(), [film]);
  return (
    <EventLog
      turns={turns}
      nameOf={nameOf}
      languageOf={languageOf}
      announce={!playback.isPlaying()}
    />
  );
}

export function ReplayPosition({
  playback,
  outcome,
}: {
  readonly playback: Playback;
  readonly outcome: ReplayOutcome;
}) {
  const { film, position } = playback;
  const last = film.last();
  return (
    <>
      <p className="replay-position">
        {new Template(EN.replay.position).fill({ index: position.index, total: last })}
      </p>
      <p className="replay-outcome" aria-live="polite">
        {playback.atEnd() ? outcome.text : ""}
      </p>
    </>
  );
}

export function useStage(film: Film): Stage {
  return useMemo(() => film.stage(), [film]);
}

export function usePresentation(
  playback: Playback,
  labels: ReadonlyMap<string, string>,
  outcome: ReplayOutcome,
): Presentation {
  const { film } = playback;
  const frame = playback.frame();
  const ending = playback.endingWhenFinished(outcome);
  return useMemo(() => film.present(frame, labels, ending), [film, frame, labels, ending]);
}
