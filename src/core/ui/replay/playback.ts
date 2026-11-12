import { type Replay, type ReplayFrame, replayFrames } from "../../replay/record";

const STEP_MILLISECONDS = 700;

const ANIMATED_SHARE = 0.8;

export const SPEEDS = [1, 2, 4] as const;

export const PLAYBACK_ACTIONS = {
  restart: "restart",
  previous: "previous",
  next: "next",
  play: "play",
  pause: "pause",
  tick: "tick",
  speed: "speed",
  load: "load",
} as const;

type StepAction = Exclude<
  (typeof PLAYBACK_ACTIONS)[keyof typeof PLAYBACK_ACTIONS],
  typeof PLAYBACK_ACTIONS.speed | typeof PLAYBACK_ACTIONS.load
>;

export type Playback = {
  readonly replay: Replay<unknown>;
  readonly frames: readonly ReplayFrame[];
  readonly index: number;
  readonly playing: boolean;
  readonly speed: number;
};

export type PlaybackStart = { readonly replay: Replay<unknown>; readonly autoPlay: boolean };

export type PlaybackAction =
  | { readonly type: StepAction }
  | { readonly type: typeof PLAYBACK_ACTIONS.speed; readonly speed: number }
  | ({ readonly type: typeof PLAYBACK_ACTIONS.load } & PlaybackStart);

type ActionOf<Type extends PlaybackAction["type"]> = Extract<PlaybackAction, { type: Type }>;

type Transitions = {
  readonly [Type in PlaybackAction["type"]]: (
    playback: Playback,
    action: ActionOf<Type>,
  ) => Playback;
};

const TRANSITIONS: Transitions = {
  restart: (playback) => ({ ...playback, index: 0 }),
  previous: (playback) => ({ ...playback, index: Math.max(playback.index - 1, 0) }),
  next: (playback) => ({ ...playback, index: Math.min(playback.index + 1, lastIndex(playback)) }),
  play: (playback) => ({ ...playback, index: replayFrom(playback), playing: true }),
  pause: (playback) => ({ ...playback, playing: false }),
  tick: (playback) => ({
    ...playback,
    index: Math.min(playback.index + 1, lastIndex(playback)),
    playing: playback.index + 1 < lastIndex(playback),
  }),
  speed: (playback, { speed }) => ({ ...playback, speed }),
  load: (playback, start) => ({ ...startPlayback(start), speed: playback.speed }),
};

export function startPlayback({ replay, autoPlay }: PlaybackStart): Playback {
  return { replay, frames: replayFrames(replay), index: 0, playing: autoPlay, speed: 1 };
}

export function playbackReducer(playback: Playback, action: PlaybackAction): Playback {
  const transition = TRANSITIONS[action.type] as (
    playback: Playback,
    action: PlaybackAction,
  ) => Playback;
  return transition(playback, action);
}

export function lastIndex(playback: Playback): number {
  return playback.frames.length - 1;
}

export function stepDelay(speed: number): number {
  return STEP_MILLISECONDS / speed;
}

export function animationMilliseconds(speed: number): number {
  return (STEP_MILLISECONDS * ANIMATED_SHARE) / speed;
}

function replayFrom(playback: Playback): number {
  const atEnd = playback.index === lastIndex(playback);
  return atEnd ? Math.min(1, lastIndex(playback)) : playback.index;
}
