import { useEffect, useState } from "react";
import { useServices } from "../../app/services";
import { finishedResult, type RunController, runStatus, useRun } from "../../app/use-run";
import type { Lesson } from "../../core/challenges/catalog";
import {
  type ChallengeRun,
  evaluateChallenge,
  type FixtureResult,
} from "../../core/challenges/evaluate";
import type { StrategyRuntime } from "../../core/sandbox/strategy";
import type { Draft } from "../../core/storage/draft";
import { EN } from "../../core/ui/locale/en";
import { uiText } from "../../core/ui/text";

export type LessonRun = {
  readonly running: boolean;
  readonly status: string;
  readonly finished: ChallengeRun | undefined;
  readonly stale: boolean;
  readonly selected: FixtureResult | undefined;
  readonly select: (fixtureId: string) => void;
  readonly start: () => void;
  readonly stop: () => void;
};

type Evaluation = {
  readonly lesson: Lesson;
  readonly draft: Draft;
  readonly runtime: StrategyRuntime;
};

type FinishedRun = Pick<LessonRun, "finished" | "selected" | "select">;

type Choice = { readonly run: ChallengeRun; readonly fixtureId: string };

type Started = { readonly start: () => void; readonly stale: boolean };

export function useLessonRun(lesson: Lesson, draft: Draft): LessonRun {
  const run = useRun<ChallengeRun>();
  const outcome = useFinishedRun(finishedResult(run.state), lesson);
  const { start, stale } = useEvaluationStart(run, { lesson, draft });
  const status =
    outcome.finished === undefined ? runStatus(run.state) : summaryOf(outcome.finished);
  return {
    ...outcome,
    stale: stale && outcome.finished !== undefined,
    running: run.running,
    status,
    start,
    stop: run.stop,
  };
}

function useFinishedRun(finished: ChallengeRun | undefined, lesson: Lesson): FinishedRun {
  const [selected, select] = useFixtureSelection(finished);
  useCompletionRecord(finished, lesson);
  return { finished, selected, select };
}

function useEvaluationStart(
  run: RunController<ChallengeRun>,
  attempt: Omit<Evaluation, "runtime">,
): Started {
  const { runtimes } = useServices();
  const [ranSource, setRanSource] = useState<string | undefined>(undefined);
  const start = () => {
    setRanSource(attempt.draft.strategy.source);
    run.start(evaluationTask({ ...attempt, runtime: runtimes }), EN.learn.running);
  };
  return { start, stale: ranSource !== attempt.draft.strategy.source };
}

function useFixtureSelection(
  finished: ChallengeRun | undefined,
): readonly [FixtureResult | undefined, (fixtureId: string) => void] {
  const [choice, setChoice] = useState<Choice | undefined>(undefined);
  const fixtureId =
    choice?.run === finished ? choice?.fixtureId : finished && firstToShow(finished);
  const select = (chosen: string) =>
    setChoice({ run: finished as ChallengeRun, fixtureId: chosen });
  return [finished?.results.find((result) => result.fixtureId === fixtureId), select];
}

function summaryOf(run: ChallengeRun): string {
  const passed = run.results.filter((result) => result.verdict.passed).length;
  return uiText(EN.learn.summary, { passed, total: run.results.length });
}

function useCompletionRecord(finished: ChallengeRun | undefined, lesson: Lesson): void {
  const { progress } = useServices();
  useEffect(() => {
    if (finished?.passed) {
      void progress.markCompleted(lesson.challenge, lesson.variant.language);
    }
  }, [finished, progress, lesson]);
}

function firstToShow(run: ChallengeRun): string {
  const failing = run.results.find((result) => !result.verdict.passed);
  return (failing ?? (run.results[0] as FixtureResult)).fixtureId;
}

function evaluationTask({ lesson, draft, runtime }: Evaluation) {
  return (report: (progress: string) => void) => {
    const { challenge } = lesson;
    const onFixture = progressReporter(challenge.fixtures.length, report);
    return evaluateChallenge(
      { challenge, strategy: draft.strategy, appearance: draft.appearance, onFixture },
      runtime,
    );
  };
}

function progressReporter(total: number, report: (progress: string) => void): () => void {
  let done = 0;
  return () => {
    done += 1;
    report(uiText(EN.learn.progress, { done, total }));
  };
}
