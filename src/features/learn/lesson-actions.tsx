import { RunToggle } from "../../app/workbench/run-toggle";
import EN from "../../core/ui/locale/en.json";

export type LessonActionsProps = {
  readonly running: boolean;
  readonly runnable: boolean;
  readonly onRun: () => void;
  readonly onStop: () => void;
  readonly onBattle: () => void;
};

export type LessonResetActionProps = {
  readonly running: boolean;
  readonly onReset: () => void;
};

export function LessonActions(props: LessonActionsProps) {
  return (
    <>
      <RunToggle {...props} label={EN.learn.run} />
      <button className="battle-action" type="button" onClick={props.onBattle}>
        {EN.learn.tryInBattle}
      </button>
    </>
  );
}

export function LessonResetAction({ running, onReset }: LessonResetActionProps) {
  return (
    <button type="button" onClick={onReset} disabled={running}>
      {EN.learn.reset}
    </button>
  );
}
