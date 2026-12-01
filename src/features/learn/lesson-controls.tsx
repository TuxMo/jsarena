import type { DraftControls } from "../../app/draft/draft-controls";
import { PublishAction } from "../../app/online-actions/publish-action";
import { RunControls } from "../../app/workbench/run-controls";
import { LessonBattleAction } from "./lesson-actions";
import type { LessonRun } from "./run/lesson-run";
export type LessonControlsProps = {
  readonly controller: DraftControls;
  readonly run: LessonRun;
  readonly onBattle: () => void;
};
export function LessonControls({ controller, run, onBattle }: LessonControlsProps) {
  return (
    <RunControls
      controller={controller}
      status={run.status()}
      actions={
        <>
          <LessonBattleAction onBattle={onBattle} />
          <PublishAction draft={controller.draft()} />
        </>
      }
    />
  );
}
