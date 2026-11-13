import { Link } from "react-router";
import { lessonPath } from "../../app/routes";
import { CHALLENGES } from "../../core/challenges/catalog";
import type { Challenge } from "../../core/challenges/types";
import { EN } from "../../core/ui/locale/en";
import { PageHeading } from "../../core/ui/page-header";
import { uiText } from "../../core/ui/text";
import type { CourseProgress } from "./navigation/course-progress";
import { useCourseProgress } from "./navigation/use-course-progress";

type TileProps = {
  readonly challenge: Challenge;
  readonly position: number;
  readonly done: boolean;
  readonly next: boolean;
};

export function LessonList() {
  const progress = useCourseProgress();
  const next = progress.next();
  return (
    <section className="lesson-list">
      <CourseHeader progress={progress} />
      <ol aria-label={EN.learn.lessons}>
        {CHALLENGES.map((challenge, index) => (
          <li key={challenge.id}>
            <LessonTile
              challenge={challenge}
              position={index + 1}
              done={progress.isDone(challenge)}
              next={challenge === next}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}

function CourseHeader({ progress }: { readonly progress: CourseProgress }) {
  const next = progress.next();
  const count = uiText(EN.learn.courseProgress, {
    done: progress.doneCount(),
    total: CHALLENGES.length,
  });
  return (
    <header className="card course-header">
      <PageHeading title={EN.learn.title} />
      <p className="lede">{EN.learn.intro}</p>
      {next !== undefined && (
        <Link className="call-to-action" to={lessonPath(next.id)}>
          {uiText(EN.learn.continue, { title: next.title })}
        </Link>
      )}
      <p className="course-count">{count}</p>
      <progress aria-label={count} value={progress.doneCount()} max={CHALLENGES.length} />
    </header>
  );
}

function LessonTile({ challenge, position, done, next }: TileProps) {
  return (
    <Link className={next ? "lesson-card next" : "lesson-card"} to={lessonPath(challenge.id)}>
      <strong>{uiText(EN.learn.numbered, { position, title: challenge.title })}</strong>
      <span>{challenge.concept}</span>
      {done && <span className="badge done">{EN.learn.completed}</span>}
      {next && <span className="badge next">{EN.learn.nextUp}</span>}
    </Link>
  );
}
