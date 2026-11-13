import { Link } from "react-router";
import { lessonPath } from "../../../app/routes";
import { CHALLENGES } from "../../../core/challenges/catalog";
import type { Challenge } from "../../../core/challenges/types";
import { EN } from "../../../core/ui/locale/en";
import { uiText } from "../../../core/ui/text";

export type LessonStepperProps = { readonly challenge: Challenge };

type StepLinkProps = {
  readonly target: Challenge | undefined;
  readonly label: string;
  readonly arrow: string;
};

export function LessonStepper({ challenge }: LessonStepperProps) {
  const index = CHALLENGES.indexOf(challenge);
  const position = uiText(EN.learn.position, { position: index + 1, total: CHALLENGES.length });
  return (
    <div className="lesson-stepper button-row">
      <StepLink
        target={CHALLENGES[index - 1]}
        label={EN.learn.previousStep}
        arrow={EN.learn.previousArrow}
      />
      <span className="pill">{position}</span>
      <StepLink
        target={CHALLENGES[index + 1]}
        label={EN.learn.nextStep}
        arrow={EN.learn.nextArrow}
      />
    </div>
  );
}

function StepLink({ target, label, arrow }: StepLinkProps) {
  return target === undefined ? null : (
    <Link
      className="step-link"
      to={lessonPath(target.id)}
      aria-label={uiText(label, { title: target.title })}
    >
      {arrow}
    </Link>
  );
}
