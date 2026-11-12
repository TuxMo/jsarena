import { type Dispatch, useEffect, useReducer } from "react";
import type { Replay } from "../../replay/record";
import {
  PLAYBACK_ACTIONS,
  type Playback,
  type PlaybackAction,
  playbackReducer,
  startPlayback,
  stepDelay,
} from "./playback";

export function usePlayback(
  replay: Replay<unknown>,
  autoPlay: boolean,
): readonly [Playback, Dispatch<PlaybackAction>] {
  const [playback, dispatch] = useReducer(playbackReducer, { replay, autoPlay }, startPlayback);
  if (playback.replay !== replay) {
    dispatch({ type: PLAYBACK_ACTIONS.load, replay, autoPlay });
  }
  useAutoAdvance(playback, dispatch);
  return [playback, dispatch];
}

function useAutoAdvance(playback: Playback, dispatch: Dispatch<PlaybackAction>): void {
  const { playing, speed } = playback;
  useEffect(() => {
    if (!playing) {
      return undefined;
    }
    const timer = setInterval(() => dispatch({ type: PLAYBACK_ACTIONS.tick }), stepDelay(speed));
    return () => clearInterval(timer);
  }, [playing, speed, dispatch]);
}
