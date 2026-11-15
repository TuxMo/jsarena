import type { Challenge } from "../../../core/challenges/types";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { Course } from "./course";
import { StepLink } from "./step-link";
export type LessonStepperProps = { readonly challenge: Challenge };
export function LessonStepper({ challenge }: LessonStepperProps) {
  const course = Course.STANDARD;
  const position = new Template(EN.learn.position).fill({
    position: course.positionOf(challenge),
    total: course.count(),
  });
  return (
    <div className="lesson-stepper button-row">
      <StepLink
        target={course.before(challenge)}
        label={EN.learn.previousStep}
        arrow={EN.learn.previousArrow}
      />
      <span className="pill">{position}</span>
      <StepLink
        target={course.after(challenge)}
        label={EN.learn.nextStep}
        arrow={EN.learn.nextArrow}
      />
    </div>
  );
}
