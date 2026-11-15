import { type Dispatch, useEffect, useReducer } from "react";
import type { Replay } from "../../replay/record";
import { Playback } from "./playback";
import { Load, type PlaybackAction, Tick } from "./playback-actions";
import type { PlaybackSpeed } from "./position";

export class ReplayFeed {
  constructor(
    private readonly replay: Replay<unknown>,
    private readonly autoPlay: boolean,
  ) {}

  keep(playback: Playback, dispatch: Dispatch<PlaybackAction>): void {
    const { film } = playback;
    if (!film.shows(this.replay)) {
      dispatch(new Load(this.replay, this.autoPlay));
    }
  }
}

export class PlaybackClock {
  constructor(
    private readonly playing: boolean,
    private readonly speed: PlaybackSpeed,
  ) {}

  start(dispatch: Dispatch<PlaybackAction>): () => void {
    return this.playing ? this.run(dispatch) : () => undefined;
  }

  private run(dispatch: Dispatch<PlaybackAction>): () => void {
    const timer = setInterval(() => dispatch(new Tick()), this.speed.stepDelay());
    return () => clearInterval(timer);
  }
}

export function usePlayback(
  replay: Replay<unknown>,
  autoPlay: boolean,
): readonly [Playback, Dispatch<PlaybackAction>] {
  const [playback, dispatch] = useReducer(
    (current: Playback, action: PlaybackAction) => action.applyTo(current),
    replay,
    (first) => Playback.start(first, autoPlay),
  );
  new ReplayFeed(replay, autoPlay).keep(playback, dispatch);
  useAutoAdvance(playback, dispatch);
  return [playback, dispatch];
}

export function useAutoAdvance(playback: Playback, dispatch: Dispatch<PlaybackAction>): void {
  const playing = playback.isPlaying();
  const speed = playback.speed();
  useEffect(() => new PlaybackClock(playing, speed).start(dispatch), [playing, speed, dispatch]);
}
