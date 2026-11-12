import { useParams } from "react-router";
import { ROUTE_PARAMETERS } from "../../app/routes";
import { Loading } from "../../app/shell/loading";
import { NotFound } from "../../app/shell/not-found";
import type { DraftController } from "../../app/use-draft";
import { Confirm } from "../../app/workbench/confirm";
import { PanelLayout } from "../../app/workbench/panel-layout";
import { useRunnable } from "../../app/workbench/use-runnable";
import { Workbench } from "../../app/workbench/workbench";
import { CHALLENGES, findLesson, type Lesson } from "../../core/challenges/catalog";
import { HERO_ID } from "../../core/challenges/objectives";
import { DEFAULT_LANGUAGE } from "../../core/contracts/strategy";
import { firstProblem } from "../../core/replay/problems";
import { EN } from "../../core/ui/locale/en";
import { PageHeader } from "../../core/ui/page-header";
import { Completion } from "./completion";
import { FixtureStage } from "./fixture-stage";
import { Hints } from "./hints";
import { LessonActions } from "./lesson-actions";
import { REPLACEMENTS, type Replacement, useLessonDraft, useReplacement } from "./use-lesson-draft";
import { type LessonRun, useLessonRun } from "./use-lesson-run";

const CONFIRM_QUESTIONS = {
  [REPLACEMENTS.reset]: EN.learn.confirmReset,
  [REPLACEMENTS.solution]: EN.learn.confirmSolution,
} as const;

type BenchProps = {
  readonly controller: DraftController;
  readonly run: LessonRun;
  readonly replacement: Replacement;
  readonly onBattle: () => void;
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
      <PageHeader title={lesson.challenge.title} concept={lesson.challenge.concept} />
      <PanelLayout
        results={run.finished}
        stage={
          <FixtureStage finished={run.finished} selected={run.selected} onSelect={run.select} />
        }
        work={
          <section className="work">
            <Briefing lesson={lesson} />
            <LessonBench
              controller={controller}
              run={run}
              replacement={replacement}
              onBattle={onBattle}
            />
            <ReplacementConfirm replacement={replacement} />
            <Hints
              variant={lesson.variant}
              onReveal={() => replacement.ask(REPLACEMENTS.solution)}
            />
            {run.stale && <p className="notice">{EN.learn.changed}</p>}
            {run.finished?.passed && !run.stale && (
              <Completion lesson={lesson} onBattle={onBattle} />
            )}
          </section>
        }
      />
    </article>
  );
}

function LessonBench({ controller, run, replacement, onBattle }: BenchProps) {
  const runnable = useRunnable(controller.draft.strategy.language);
  const actions = (
    <LessonActions
      running={run.running}
      runnable={runnable}
      onRun={run.start}
      onStop={run.stop}
      onReset={() => replacement.ask(REPLACEMENTS.reset)}
      onBattle={onBattle}
    />
  );
  return (
    <Workbench
      controller={controller}
      diagnostic={run.selected && firstProblem(run.selected.replay, HERO_ID)}
      runnable={runnable}
      status={run.status}
      actions={actions}
    />
  );
}

function Briefing({ lesson }: { readonly lesson: Lesson }) {
  return (
    <div className="briefing">
      <h2>{EN.learn.goal}</h2>
      <p className="goal">{lesson.challenge.goal}</p>
      <p>{lesson.variant.briefing}</p>
    </div>
  );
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
