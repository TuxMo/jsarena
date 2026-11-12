import type { Dispatch } from "react";
import { EN } from "../locale/en";
import { uiText } from "../text";
import {
  lastIndex,
  PLAYBACK_ACTIONS,
  type Playback,
  type PlaybackAction,
  SPEEDS,
} from "./playback";

export type ReplayControlsProps = {
  readonly playback: Playback;
  readonly dispatch: Dispatch<PlaybackAction>;
};

export function ReplayControls({ playback, dispatch }: ReplayControlsProps) {
  const send = (type: (typeof PLAYBACK_ACTIONS)["restart" | "previous" | "next"]) => () =>
    dispatch({ type });
  return (
    <fieldset className="replay-controls">
      <legend className="visually-hidden">{EN.replay.controls}</legend>
      <button type="button" onClick={send(PLAYBACK_ACTIONS.restart)}>
        {EN.replay.restart}
      </button>
      <StepButton
        label={EN.replay.previous}
        available={playback.index > 0}
        onStep={send(PLAYBACK_ACTIONS.previous)}
      />
      <PlayToggle playback={playback} dispatch={dispatch} />
      <StepButton
        label={EN.replay.next}
        available={playback.index < lastIndex(playback)}
        onStep={send(PLAYBACK_ACTIONS.next)}
      />
      <SpeedPicker playback={playback} dispatch={dispatch} />
    </fieldset>
  );
}

type StepButtonProps = {
  readonly label: string;
  readonly available: boolean;
  readonly onStep: () => void;
};

function StepButton({ label, available, onStep }: StepButtonProps) {
  return (
    <button type="button" aria-disabled={!available} onClick={available ? onStep : undefined}>
      {label}
    </button>
  );
}

function PlayToggle({ playback, dispatch }: ReplayControlsProps) {
  const type = playback.playing ? PLAYBACK_ACTIONS.pause : PLAYBACK_ACTIONS.play;
  return (
    <button type="button" onClick={() => dispatch({ type })}>
      {playback.playing ? EN.replay.pause : EN.replay.play}
    </button>
  );
}

function SpeedPicker({ playback, dispatch }: ReplayControlsProps) {
  const choose = (speed: number) => dispatch({ type: PLAYBACK_ACTIONS.speed, speed });
  return (
    <label>
      {EN.replay.speed}
      <select value={playback.speed} onChange={(event) => choose(Number(event.target.value))}>
        {SPEEDS.map((option) => (
          <option key={option} value={option}>
            {uiText(EN.replay.speedOption, { speed: option })}
          </option>
        ))}
      </select>
    </label>
  );
}
