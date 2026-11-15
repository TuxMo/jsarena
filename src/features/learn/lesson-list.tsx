import { Link } from "react-router";
import { AppRoute } from "../../app/routes/app-route";
import type { Challenge } from "../../core/challenges/types";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { Template } from "../../core/ui/text/template";
import { Course } from "./navigation/course";
import type { CourseProgress } from "./navigation/course-progress";
import { useCourseProgress } from "./navigation/use-course-progress";

export type TileProps = {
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
        {Course.STANDARD.lessons((challenge, position) => (
          <li key={challenge.id}>
            <LessonTile
              challenge={challenge}
              position={position}
              done={progress.isDone(challenge)}
              next={challenge === next}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
export function CourseHeader({ progress }: { readonly progress: CourseProgress }) {
  const next = progress.next();
  const total = Course.STANDARD.count();
  const count = new Template(EN.learn.courseProgress).fill({ done: progress.doneCount(), total });
  return (
    <header className="card course-header">
      <PageHeading title={EN.learn.title} />
      <p className="lede">{EN.learn.intro}</p>
      {next !== undefined && (
        <Link className="call-to-action" to={AppRoute.LEARN.child(next.id)}>
          {new Template(EN.learn.continue).fill({ title: next.title })}
        </Link>
      )}
      <p className="course-count">{count}</p>
      <progress aria-label={count} value={progress.doneCount()} max={total} />
    </header>
  );
}
export function LessonTile({ challenge, position, done, next }: TileProps) {
  return (
    <Link
      className={next ? "lesson-card next" : "lesson-card"}
      to={AppRoute.LEARN.child(challenge.id)}
    >
      <strong>{new Template(EN.learn.numbered).fill({ position, title: challenge.title })}</strong>
      <span>{challenge.concept}</span>
      {done && <span className="badge done">{EN.learn.completed}</span>}
      {next && <span className="badge next">{EN.learn.nextUp}</span>}
    </Link>
  );
}
