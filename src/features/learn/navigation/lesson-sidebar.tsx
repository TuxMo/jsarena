import EN from "../../../core/ui/locale/en.json";
import { Course } from "./course";
import { LessonLink } from "./lesson-link";
import { useCourseProgress } from "./use-course-progress";
export type LessonSidebarProps = {
  readonly currentId: string;
  readonly passed?: boolean | undefined;
};
export function LessonSidebar({ currentId, passed = false }: LessonSidebarProps) {
  const stored = useCourseProgress();
  const progress = passed ? stored.withPassed(currentId) : stored;
  return (
    <nav className="card lesson-nav" aria-label={EN.learn.lessons}>
      <p className="lesson-nav-title">{EN.learn.lessons}</p>
      <ol>
        {Course.STANDARD.lessons((challenge) => (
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
