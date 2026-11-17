import type { TrackLesson } from "../../../core/challenges/track-catalog";
import EN from "../../../core/ui/locale/en.json";
import type { LessonRun } from "../run/lesson-run";
import { Completion } from "./completion";

export type LessonResultsProps = {
  readonly lesson: TrackLesson;
  readonly run: LessonRun;
  readonly onBattle: () => void;
};

export function LessonResults({ lesson, run, onBattle }: LessonResultsProps) {
  return (
    <>
      {run.hasResults() ? null : <p>{EN.drawer.noResults}</p>}
      {run.isStale() && <p className="notice">{EN.learn.changed}</p>}
      {run.showsCompletion() && <Completion lesson={lesson} onBattle={onBattle} />}
    </>
  );
}
