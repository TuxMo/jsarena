import { RunToggle } from "../../app/workbench/run-toggle";
import EN from "../../core/ui/locale/en.json";

export type LessonRunActionProps = {
  readonly running: boolean;
  readonly runnable: boolean;
  readonly onRun: () => void;
  readonly onStop: () => void;
};

export type LessonBattleActionProps = {
  readonly onBattle: () => void;
};

export type LessonResetActionProps = {
  readonly running: boolean;
  readonly onReset: () => void;
};

export function LessonRunAction(props: LessonRunActionProps) {
  return <RunToggle {...props} label={EN.learn.run} />;
}

export function LessonBattleAction({ onBattle }: LessonBattleActionProps) {
  return (
    <button className="battle-action" type="button" onClick={onBattle}>
      {EN.learn.tryInBattle}
    </button>
  );
}

export function LessonResetAction({ running, onReset }: LessonResetActionProps) {
  return (
    <button type="button" onClick={onReset} disabled={running}>
      {EN.learn.reset}
    </button>
  );
}
