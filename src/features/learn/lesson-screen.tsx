import type { DraftControls } from "../../app/draft/draft-controls";
import { useDiagnosis } from "../../app/workbench/diagnostic/use-diagnosis";
import { EditorPanel } from "../../app/workbench/editor-panel";
import { MonsterAvatar } from "../../app/workbench/monster/monster-avatar";
import { WorkspaceLayout } from "../../app/workspace/workspace-layout";
import type { TrackLesson } from "../../core/challenges/track-catalog";
import EN from "../../core/ui/locale/en.json";
import type { ReplacementChoice } from "./draft/replacement";
import { LessonDrawer } from "./drawer/lesson-drawer";
import { FixtureStage } from "./fixtures/fixture-stage";
import { LessonResetAction, LessonRunAction } from "./lesson-actions";
import { LessonControls } from "./lesson-controls";
import { LessonGoal } from "./lesson-goal";
import { LessonSidebar } from "./navigation/lesson-sidebar";
import { LessonStepper } from "./navigation/lesson-stepper";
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
          action={
            <div className="lesson-run-action">
              <LessonRunAction
                running={run.isRunning()}
                runnable={diagnosis.isRunnable()}
                onRun={() => run.start()}
                onStop={() => run.stop()}
              />
            </div>
          }
        />
      }
      stageToolbar={<MonsterAvatar controller={controller} />}
      editor={
        <EditorPanel
          controller={controller}
          diagnostic={diagnostic}
          action={
            <LessonResetAction running={run.isRunning()} onReset={() => replacement.askReset()} />
          }
        />
      }
      navigation={
        <nav className="phone-lesson-stepper" aria-label={EN.learn.lessonSteps}>
          <LessonStepper lesson={lesson} />
        </nav>
      }
      guidance={<LessonGuidance lesson={lesson} />}
      controls={<LessonControls controller={controller} run={run} onBattle={onBattle} />}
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

export function LessonGuidance({ lesson }: { readonly lesson: TrackLesson }) {
  const { variant } = lesson;
  return <p>{variant.briefing}</p>;
}

export function LessonNav({ lesson, run }: LessonNavProps) {
  const { challenge, track } = lesson;
  return <LessonSidebar currentId={challenge.id} trackId={track.id} passed={run.passed()} />;
}
