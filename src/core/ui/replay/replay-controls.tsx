import type { Dispatch } from "react";
import EN from "../locale/en.json";
import { SelectMenu } from "../select/select-menu";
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
  readonly launch?: ReplayLaunch | undefined;
};

export type StepButtonProps = {
  readonly label: string;
  readonly icon: string;
  readonly available: boolean;
  readonly onStep: () => void;
};

export type ReplayLaunch = {
  readonly required: boolean;
  readonly running: boolean;
  readonly available: boolean;
  readonly onPlay: () => void;
  readonly onStop: () => void;
  readonly playLabel?: string;
};

export type ReplayControlButtonProps = {
  readonly label: string;
  readonly icon: string;
  readonly disabled?: boolean;
  readonly onClick?: (() => void) | undefined;
};

export function ReplayControls({ playback, dispatch, launch }: ReplayControlsProps) {
  return (
    <fieldset className="replay-controls">
      <legend className="visually-hidden">{EN.replay.controls}</legend>
      <ReplayControlButton
        label={EN.replay.restart}
        icon={EN.replay.restartIcon}
        onClick={() => dispatch(new Restart())}
      />
      <StepButton
        label={EN.replay.previous}
        icon={EN.replay.previousIcon}
        available={playback.canStepBack()}
        onStep={() => dispatch(new Previous())}
      />
      <PlayToggle playback={playback} dispatch={dispatch} launch={launch} />
      <StepButton
        label={EN.replay.next}
        icon={EN.replay.nextIcon}
        available={playback.canStepForward()}
        onStep={() => dispatch(new Next())}
      />
      <SpeedPicker playback={playback} dispatch={dispatch} />
    </fieldset>
  );
}

export function StandbyReplayControls(launch: ReplayLaunch) {
  const { running, available, onPlay, onStop } = launch;
  const label = running ? EN.replay.stop : EN.replay.play;
  const icon = running ? EN.replay.stopIcon : EN.replay.playIcon;
  return (
    <fieldset className="replay-controls">
      <legend className="visually-hidden">{EN.replay.controls}</legend>
      <ReplayControlButton label={EN.replay.restart} icon={EN.replay.restartIcon} disabled />
      <ReplayControlButton label={EN.replay.previous} icon={EN.replay.previousIcon} disabled />
      <ReplayControlButton
        label={running ? label : (launch.playLabel ?? label)}
        icon={running ? icon : (launch.playLabel ?? icon)}
        disabled={!running && !available}
        onClick={running ? onStop : onPlay}
      />
      <ReplayControlButton label={EN.replay.next} icon={EN.replay.nextIcon} disabled />
      <SpeedMenu value="1" options={[1]} onChange={onPlay} disabled />
    </fieldset>
  );
}

export function ReplayControlButton(props: ReplayControlButtonProps) {
  return (
    <button
      type="button"
      aria-label={props.label}
      title={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.icon}
    </button>
  );
}

export function StepButton({ label, icon, available, onStep }: StepButtonProps) {
  return (
    <ReplayControlButton
      label={label}
      icon={icon}
      disabled={!available}
      onClick={available ? onStep : undefined}
    />
  );
}

export function PlayToggle({ playback, dispatch, launch }: ReplayControlsProps) {
  if (launch?.running) {
    return <ExecutionStop launch={launch} />;
  }
  if (launch?.required) {
    return <ExecutionPlay launch={launch} />;
  }
  return <PlaybackToggle playback={playback} dispatch={dispatch} />;
}

export function ExecutionStop({ launch }: { readonly launch: ReplayLaunch }) {
  return (
    <ReplayControlButton label={EN.replay.stop} icon={EN.replay.stopIcon} onClick={launch.onStop} />
  );
}

export function ExecutionPlay({ launch }: { readonly launch: ReplayLaunch }) {
  return (
    <ReplayControlButton
      label={launch.playLabel ?? EN.replay.play}
      icon={launch.playLabel ?? EN.replay.playIcon}
      disabled={!launch.available}
      onClick={launch.onPlay}
    />
  );
}

export function PlaybackToggle({ playback, dispatch }: ReplayControlsProps) {
  const playing = playback.isPlaying();
  const action = playing ? new Pause() : new Play();
  return (
    <ReplayControlButton
      label={playing ? EN.replay.pause : EN.replay.play}
      icon={playing ? EN.replay.pauseIcon : EN.replay.playIcon}
      onClick={() => dispatch(action)}
    />
  );
}

export function SpeedPicker({ playback, dispatch }: ReplayControlsProps) {
  const multipliers = PlaybackSpeeds.ALL.multipliers();
  const speed = playback.speed();
  return (
    <SpeedMenu
      value={String(speed.multiplier())}
      options={multipliers}
      onChange={(value) => dispatch(new ChangeSpeed(Number(value)))}
    />
  );
}

export type SpeedMenuProps = {
  readonly value: string;
  readonly options: readonly number[];
  readonly onChange: (value: string) => void;
  readonly disabled?: boolean;
};

export function SpeedMenu({ value, options, onChange, disabled }: SpeedMenuProps) {
  const choices = options.map((speed) => ({
    value: String(speed),
    label: new Template(EN.replay.speedOption).fill({ speed }),
  }));
  const availability = disabled === undefined ? {} : { disabled };
  return (
    <SelectMenu
      label={EN.replay.speed}
      value={value}
      options={choices}
      onChange={onChange}
      {...availability}
    />
  );
}
