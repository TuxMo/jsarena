import type { Dispatch } from "react";
import EN from "../locale/en.json";
import { Template } from "../text/template";
import type { Playback } from "./playback";
import {
  ChangeSpeed,
  Next,
  Pause,
  Play,
  type PlaybackAction,
  Previous,
  Restart,
} from "./playback-actions";
import { PlaybackSpeeds } from "./position";

export type ReplayControlsProps = {
  readonly playback: Playback;
  readonly dispatch: Dispatch<PlaybackAction>;
};

export type StepButtonProps = {
  readonly label: string;
  readonly available: boolean;
  readonly onStep: () => void;
};

export function ReplayControls({ playback, dispatch }: ReplayControlsProps) {
  return (
    <fieldset className="replay-controls">
      <legend className="visually-hidden">{EN.replay.controls}</legend>
      <button type="button" onClick={() => dispatch(new Restart())}>
        {EN.replay.restart}
      </button>
      <StepButton
        label={EN.replay.previous}
        available={playback.canStepBack()}
        onStep={() => dispatch(new Previous())}
      />
      <PlayToggle playback={playback} dispatch={dispatch} />
      <StepButton
        label={EN.replay.next}
        available={playback.canStepForward()}
        onStep={() => dispatch(new Next())}
      />
      <SpeedPicker playback={playback} dispatch={dispatch} />
    </fieldset>
  );
}

export function StandbyReplayControls() {
  return (
    <fieldset className="replay-controls" disabled>
      <legend className="visually-hidden">{EN.replay.controls}</legend>
      <button type="button">{EN.replay.restart}</button>
      <button type="button">{EN.replay.previous}</button>
      <button type="button">{EN.replay.play}</button>
      <button type="button">{EN.replay.next}</button>
      <label>
        {EN.replay.speed}
        <select defaultValue="1">
          <option value="1">{new Template(EN.replay.speedOption).fill({ speed: 1 })}</option>
        </select>
      </label>
    </fieldset>
  );
}

export function StepButton({ label, available, onStep }: StepButtonProps) {
  return (
    <button type="button" aria-disabled={!available} onClick={available ? onStep : undefined}>
      {label}
    </button>
  );
}

export function PlayToggle({ playback, dispatch }: ReplayControlsProps) {
  const playing = playback.isPlaying();
  const action = playing ? new Pause() : new Play();
  return (
    <button type="button" onClick={() => dispatch(action)}>
      {playing ? EN.replay.pause : EN.replay.play}
    </button>
  );
}

export function SpeedPicker({ playback, dispatch }: ReplayControlsProps) {
  const multipliers = PlaybackSpeeds.ALL.multipliers();
  const speed = playback.speed();
  return (
    <label>
      {EN.replay.speed}
      <select
        value={speed.multiplier()}
        onChange={({ target }) => dispatch(new ChangeSpeed(Number(target.value)))}
      >
        {multipliers.map((option) => (
          <option key={option} value={option}>
            {new Template(EN.replay.speedOption).fill({ speed: option })}
          </option>
        ))}
      </select>
    </label>
  );
}
