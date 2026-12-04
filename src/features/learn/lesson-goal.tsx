import { GoalBar } from "../../app/workspace/goal-bar";
import type { TrackLesson } from "../../core/challenges/track-catalog";
import EN from "../../core/ui/locale/en.json";
import { LessonNextLink, LessonStepper } from "./navigation/lesson-stepper";

export type LessonGoalProps = {
  readonly lesson: TrackLesson;
  readonly listOpen: boolean;
  readonly onToggleList: () => void;
};

export function LessonGoal({ lesson, listOpen, onToggleList }: LessonGoalProps) {
  const { challenge } = lesson;
  const toggle = (
    <button type="button" aria-expanded={listOpen} onClick={onToggleList}>
      {EN.learn.lessonListButton}
    </button>
  );
  return (
    <GoalBar
      title={challenge.title}
      goal={challenge.goal}
      leading={toggle}
      trailing={
        <div className="lesson-goal-actions">
          <div className="wide-lesson-stepper">
            <LessonStepper lesson={lesson} />
          </div>
          <LessonNextLink lesson={lesson} />
        </div>
      }
    />
  );
}
