import { Link } from "react-router";
import { AppRoute } from "../../../app/routes/app-route";
import type { Challenge } from "../../../core/challenges/types";
import { Template } from "../../../core/ui/text/template";
export type StepLinkProps = {
  readonly target: Challenge | undefined;
  readonly trackId: string;
  readonly label: string;
  readonly arrow: string;
};
export function StepLink({ target, trackId, label, arrow }: StepLinkProps) {
  return target === undefined ? null : (
    <Link
      className="step-link"
      to={AppRoute.LEARN.learnLesson(trackId, target.id)}
      aria-label={new Template(label).fill({ title: target.title })}
    >
      {arrow}
    </Link>
  );
}
