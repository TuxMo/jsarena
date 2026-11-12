import { Link } from "react-router";
import { lessonPath } from "../../app/routes";
import { CHALLENGES, type Lesson } from "../../core/challenges/catalog";
import { EN } from "../../core/ui/locale/en";
import { uiText } from "../../core/ui/text";

export type CompletionProps = { readonly lesson: Lesson; readonly onBattle: () => void };

export function Completion({ lesson, onBattle }: CompletionProps) {
  const next = CHALLENGES[CHALLENGES.indexOf(lesson.challenge) + 1];
  return (
    <section className="completion">
      <h2>{EN.learn.complete}</h2>
      <p>{lesson.variant.explanation}</p>
      <div className="button-row">
        <button type="button" className="primary" onClick={onBattle}>
          {EN.learn.tryInBattle}
        </button>
        {next !== undefined && (
          <Link to={lessonPath(next.id)}>{uiText(EN.learn.nextLesson, { title: next.title })}</Link>
        )}
      </div>
    </section>
  );
}
