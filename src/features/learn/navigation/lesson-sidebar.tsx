import { Link } from "react-router";
import { lessonPath } from "../../../app/routes";
import { CHALLENGES } from "../../../core/challenges/catalog";
import type { Challenge } from "../../../core/challenges/types";
import { EN } from "../../../core/ui/locale/en";
import { useCourseProgress } from "./use-course-progress";

export type LessonSidebarProps = {
  readonly currentId: string;
  readonly passed?: boolean | undefined;
};

type LessonLinkProps = {
  readonly challenge: Challenge;
  readonly current: boolean;
  readonly done: boolean;
};

export function LessonSidebar({ currentId, passed = false }: LessonSidebarProps) {
  const stored = useCourseProgress();
  const progress = passed ? stored.withPassed(currentId) : stored;
  return (
    <nav className="card lesson-nav" aria-label={EN.learn.lessons}>
      <p className="lesson-nav-title">{EN.learn.lessons}</p>
      <ol>
        {CHALLENGES.map((challenge) => (
          <li key={challenge.id}>
            <LessonLink
              challenge={challenge}
              current={challenge.id === currentId}
              done={progress.isDone(challenge)}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}

function LessonLink({ challenge, current, done }: LessonLinkProps) {
  return (
    <Link to={lessonPath(challenge.id)} aria-current={current ? "page" : undefined}>
      <span className="mark" aria-hidden="true">
        {markOf(current, done)}
      </span>
      {challenge.title}
      {done && <span className="visually-hidden"> {EN.learn.completed}</span>}
    </Link>
  );
}

function markOf(current: boolean, done: boolean): string {
  if (done) {
    return EN.learn.markCompleted;
  }
  return current ? EN.learn.markCurrent : EN.learn.markOpen;
}
