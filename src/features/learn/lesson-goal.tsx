import { GoalBar } from "../../app/workspace/goal-bar";
import type { Lesson } from "../../core/challenges/catalog";
import EN from "../../core/ui/locale/en.json";
import { LessonStepper } from "./navigation/lesson-stepper";

export type LessonGoalProps = {
  readonly lesson: Lesson;
  readonly listOpen: boolean;
  readonly onToggleList: () => void;
};

export function LessonGoal({ lesson, listOpen, onToggleList }: LessonGoalProps) {
  const { challenge, variant } = lesson;
  const toggle = (
    <button type="button" aria-expanded={listOpen} onClick={onToggleList}>
      {EN.learn.lessonListButton}
    </button>
  );
  return (
    <GoalBar
      title={challenge.title}
      goal={challenge.goal}
      detail={variant.briefing}
      leading={toggle}
      trailing={<LessonStepper challenge={challenge} />}
    />
  );
}
