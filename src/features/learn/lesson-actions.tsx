import { RunToggle } from "../../app/workbench/run-toggle";
import EN from "../../core/ui/locale/en.json";

export type LessonActionsProps = {
  readonly running: boolean;
  readonly runnable: boolean;
  readonly onRun: () => void;
  readonly onStop: () => void;
  readonly onReset: () => void;
  readonly onBattle: () => void;
};

export function LessonActions(props: LessonActionsProps) {
  return (
    <>
      <RunToggle {...props} label={EN.learn.run} />
      <button type="button" onClick={props.onReset} disabled={props.running}>
        {EN.learn.reset}
      </button>
      <button type="button" onClick={props.onBattle}>
        {EN.learn.tryInBattle}
      </button>
    </>
  );
}
