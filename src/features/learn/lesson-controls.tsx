import type { DraftControls } from "../../app/draft/draft-controls";
import { PublishAction } from "../../app/online-actions/publish-action";
import { RunControls } from "../../app/workbench/run-controls";
import type { ReplacementChoice } from "./draft/replacement";
import { LessonActions } from "./lesson-actions";
import type { LessonRun } from "./run/lesson-run";
export type LessonControlsProps = {
  readonly controller: DraftControls;
  readonly run: LessonRun;
  readonly runnable: boolean;
  readonly replacement: ReplacementChoice;
  readonly onBattle: () => void;
};
export function LessonControls({
  controller,
  run,
  runnable,
  replacement,
  onBattle,
}: LessonControlsProps) {
  return (
    <RunControls
      controller={controller}
      status={run.status()}
      actions={
        <>
          <LessonActions
            running={run.isRunning()}
            runnable={runnable}
            onRun={() => run.start()}
            onStop={() => run.stop()}
            onReset={() => replacement.askReset()}
            onBattle={onBattle}
          />
          <PublishAction draft={controller.draft()} />
        </>
      }
    />
  );
}
