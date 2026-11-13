import { useParams } from "react-router";
import { ROUTE_PARAMETERS } from "../../app/routes";
import { Loading } from "../../app/shell/loading";
import { NotFound } from "../../app/shell/not-found";
import type { DraftController } from "../../app/use-draft";
import { Confirm } from "../../app/workbench/confirm";
import { EditorPanel } from "../../app/workbench/editor-panel";
import { RunControls } from "../../app/workbench/run-controls";
import { shownDiagnostic } from "../../app/workbench/shown-diagnostic";
import { useRunnable } from "../../app/workbench/use-runnable";
import { WorkspaceLayout } from "../../app/workspace/workspace-layout";
import { CHALLENGES, findLesson, type Lesson } from "../../core/challenges/catalog";
import { HERO_ID } from "../../core/challenges/objectives";
import type { Diagnostic } from "../../core/contracts/decision";
import { DEFAULT_LANGUAGE } from "../../core/contracts/strategy";
import { firstProblem } from "../../core/replay/problems";
import { EN } from "../../core/ui/locale/en";
import { FixtureStage } from "./fixtures/fixture-stage";
import { LessonActions } from "./lesson-actions";
import { LessonDrawer } from "./lesson-drawer";
import { LessonGoal } from "./lesson-goal";
import { LessonSidebar } from "./navigation/lesson-sidebar";
import { useLessonList } from "./navigation/use-lesson-list";
import { REPLACEMENTS, type Replacement, useLessonDraft, useReplacement } from "./use-lesson-draft";
import { type LessonRun, useLessonRun } from "./use-lesson-run";

const CONFIRM_QUESTIONS = {
  [REPLACEMENTS.reset]: EN.learn.confirmReset,
  [REPLACEMENTS.solution]: EN.learn.confirmSolution,
} as const;

type ScreenProps = {
  readonly lesson: Lesson;
  readonly controller: DraftController;
  readonly run: LessonRun;
  readonly replacement: Replacement;
  readonly onBattle: () => void;
};

type LessonBench = {
  readonly runnable: boolean;
  readonly diagnostic: Diagnostic | undefined;
};

type ControlsProps = {
  readonly controller: DraftController;
  readonly run: LessonRun;
  readonly actions: Pick<ScreenProps, "replacement" | "onBattle"> & { readonly runnable: boolean };
};

type WorkspaceProps = {
  readonly lesson: Lesson;
  readonly controller: DraftController;
  readonly tryInBattle: () => Promise<void>;
};

export function LessonPage() {
  const lessonId = useParams()[ROUTE_PARAMETERS.lessonId];
  const lesson = findLesson(CHALLENGES, lessonId, DEFAULT_LANGUAGE);
  return lesson === undefined ? (
    <NotFound />
  ) : (
    <LessonDraftLoader key={lesson.challenge.id} lesson={lesson} />
  );
}

function LessonDraftLoader({ lesson }: { readonly lesson: Lesson }) {
  const { controller, tryInBattle } = useLessonDraft(lesson);
  return controller === undefined ? (
    <Loading text={EN.workbench.loading} />
  ) : (
    <LessonWorkspace lesson={lesson} controller={controller} tryInBattle={tryInBattle} />
  );
}

function LessonWorkspace({ lesson, controller, tryInBattle }: WorkspaceProps) {
  const run = useLessonRun(lesson, controller.draft);
  const replacement = useReplacement(controller, lesson.variant);
  const onBattle = () => void tryInBattle();
  return (
    <article className="lesson">
      <LessonScreen
        lesson={lesson}
        controller={controller}
        run={run}
        replacement={replacement}
        onBattle={onBattle}
      />
      <ReplacementConfirm replacement={replacement} />
    </article>
  );
}

function LessonScreen({ lesson, controller, run, replacement, onBattle }: ScreenProps) {
  const list = useLessonList();
  const bench = useLessonBench(controller, run);
  return (
    <WorkspaceLayout
      goal={<LessonGoal lesson={lesson} listOpen={list.open} onToggleList={list.toggle} />}
      side={list.open ? <LessonNav lesson={lesson} run={run} /> : undefined}
      stage={<FixtureStage finished={run.finished} selected={run.selected} onSelect={run.select} />}
      editor={<EditorPanel controller={controller} diagnostic={bench.diagnostic} />}
      controls={
        <LessonControls
          controller={controller}
          run={run}
          actions={{ runnable: bench.runnable, replacement, onBattle }}
        />
      }
      drawer={
        <LessonDrawer
          lesson={lesson}
          run={run}
          diagnostic={bench.diagnostic}
          onBattle={onBattle}
          onReveal={() => replacement.ask(REPLACEMENTS.solution)}
        />
      }
    />
  );
}

function useLessonBench(controller: DraftController, run: LessonRun): LessonBench {
  const { language } = controller.draft.strategy;
  const runnable = useRunnable(language);
  const problem = run.selected && firstProblem(run.selected.replay, HERO_ID);
  return { runnable, diagnostic: shownDiagnostic(language, runnable, problem) };
}

function LessonControls({ controller, run, actions }: ControlsProps) {
  const { runnable, replacement, onBattle } = actions;
  return (
    <RunControls
      controller={controller}
      status={run.status}
      actions={
        <LessonActions
          running={run.running}
          runnable={runnable}
          onRun={run.start}
          onStop={run.stop}
          onReset={() => replacement.ask(REPLACEMENTS.reset)}
          onBattle={onBattle}
        />
      }
    />
  );
}

function LessonNav({ lesson, run }: Pick<ScreenProps, "lesson" | "run">) {
  return <LessonSidebar currentId={lesson.challenge.id} passed={run.finished?.passed} />;
}

function ReplacementConfirm({ replacement }: { readonly replacement: Replacement }) {
  const { pending } = replacement;
  return pending === undefined ? null : (
    <Confirm
      question={CONFIRM_QUESTIONS[pending]}
      onConfirm={replacement.confirm}
      onCancel={replacement.cancel}
    />
  );
}
