import { Link } from "react-router";
import { AppRoute } from "../../../app/routes/app-route";
import type { Challenge } from "../../../core/challenges/types";
import EN from "../../../core/ui/locale/en.json";
import { LessonMark } from "./lesson-mark";

export type LessonLinkProps = {
  readonly challenge: Challenge;
  readonly trackId: string;
  readonly current: boolean;
  readonly done: boolean;
};

export function LessonLink({ challenge, trackId, current, done }: LessonLinkProps) {
  return (
    <Link
      to={AppRoute.LEARN.learnLesson(trackId, challenge.id)}
      aria-current={current ? "page" : undefined}
    >
      <span className="mark" aria-hidden="true">
        {new LessonMark(current, done).text()}
      </span>
      {challenge.title}
      {done && <span className="visually-hidden"> {EN.learn.completed}</span>}
    </Link>
  );
}
