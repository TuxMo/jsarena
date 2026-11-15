import { useEffect, useState } from "react";
import { useRun } from "../../../app/run/use-run";
import { useServices } from "../../../app/services/services";
import type { Lesson } from "../../../core/challenges/catalog";
import type { ChallengeRun } from "../../../core/challenges/evaluate";
import type { Draft } from "../../../core/storage/draft";
import { CompletionRecord } from "./completion-record";
import { LessonAttempt, LessonEvaluation } from "./lesson-evaluation";
import { LessonMemory, LessonRecall } from "./lesson-memory";
import { LessonRun } from "./lesson-run";
import { LessonStart } from "./lesson-start";
export function useLessonRun(lesson: Lesson, draft: Draft): LessonRun {
  const run = useRun<ChallengeRun>();
  const lessonStart = useLessonStart(lesson, draft);
  useCompletionRecord(run.result(), lesson);
  return new LessonRun(run, lessonStart);
}
export function useLessonStart(lesson: Lesson, draft: Draft): LessonStart {
  const { runtimes } = useServices();
  const [recall, change] = useState(LessonRecall.NONE);
  const evaluation = new LessonEvaluation(new LessonAttempt(lesson, draft), runtimes);
  return new LessonStart(evaluation, new LessonMemory(recall, change));
}
export function useCompletionRecord(finished: ChallengeRun | undefined, lesson: Lesson): void {
  const { progress } = useServices();
  useEffect(
    () => new CompletionRecord(progress, lesson).record(finished),
    [finished, progress, lesson],
  );
}
