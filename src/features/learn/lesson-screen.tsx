import type { DraftControls } from "../../app/draft/draft-controls";
import { useDiagnosis } from "../../app/workbench/diagnostic/use-diagnosis";
import { EditorPanel } from "../../app/workbench/editor-panel";
import { WorkspaceLayout } from "../../app/workspace/workspace-layout";
import type { TrackLesson } from "../../core/challenges/track-catalog";
import type { ReplacementChoice } from "./draft/replacement";
import { LessonDrawer } from "./drawer/lesson-drawer";
import { FixtureStage } from "./fixtures/fixture-stage";
import { LessonControls } from "./lesson-controls";
import { LessonGoal } from "./lesson-goal";
import { LessonSidebar } from "./navigation/lesson-sidebar";
import { useLessonList } from "./navigation/use-lesson-list";
import type { LessonRun } from "./run/lesson-run";

export type LessonScreenProps = {
  readonly lesson: TrackLesson;
  readonly controller: DraftControls;
  readonly run: LessonRun;
  readonly replacement: ReplacementChoice;
  readonly onBattle: () => void;
};

export type LessonNavProps = { readonly lesson: TrackLesson; readonly run: LessonRun };

export function LessonScreen({
  lesson,
  controller,
  run,
  replacement,
  onBattle,
}: LessonScreenProps) {
  const list = useLessonList();
  const diagnosis = useDiagnosis(controller, run.problem());
  const diagnostic = diagnosis.diagnostic();
  const draft = controller.draft();
  return (
    <WorkspaceLayout
      goal={
        <LessonGoal lesson={lesson} listOpen={list.isOpen()} onToggleList={() => list.toggle()} />
      }
      side={list.isOpen() ? <LessonNav lesson={lesson} run={run} /> : undefined}
      stage={
        <FixtureStage
          finished={run.finished()}
          selected={run.selected()}
          onSelect={(fixtureId) => run.select(fixtureId)}
          attempt={{ challenge: lesson.challenge, ...draft }}
        />
      }
      editor={<EditorPanel controller={controller} diagnostic={diagnostic} />}
      controls={
        <LessonControls
          controller={controller}
          run={run}
          runnable={diagnosis.isRunnable()}
          replacement={replacement}
          onBattle={onBattle}
        />
      }
      drawer={
        <LessonDrawer
          lesson={lesson}
          run={run}
          diagnostic={diagnostic}
          onBattle={onBattle}
          onReveal={() => replacement.askSolution()}
        />
      }
    />
  );
}

export function LessonNav({ lesson, run }: LessonNavProps) {
  const { challenge, track } = lesson;
  return <LessonSidebar currentId={challenge.id} trackId={track.id} passed={run.passed()} />;
}
