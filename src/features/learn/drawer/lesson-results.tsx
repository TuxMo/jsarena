import type { TrackLesson } from "../../../core/challenges/track-catalog";
import EN from "../../../core/ui/locale/en.json";
import { FixtureLog } from "../fixtures/fixture-log";
import { FixtureResults } from "../fixtures/fixture-results";
import type { LessonRun } from "../run/lesson-run";
import { Completion } from "./completion";

export type LessonResultsProps = {
  readonly lesson: TrackLesson;
  readonly run: LessonRun;
  readonly onBattle: () => void;
};

export function LessonResults({ lesson, run, onBattle }: LessonResultsProps) {
  const finished = run.finished();
  const selected = run.selected();
  return (
    <>
      {finished === undefined ? (
        <p>{EN.learn.noResults}</p>
      ) : (
        <FixtureResults
          run={finished}
          selectedId={selected?.fixtureId}
          onSelect={(fixtureId) => run.select(fixtureId)}
        />
      )}
      {selected === undefined ? null : <FixtureLog result={selected} />}
      {run.isStale() && <p className="notice">{EN.learn.changed}</p>}
      {run.showsCompletion() && <Completion lesson={lesson} onBattle={onBattle} />}
    </>
  );
}
