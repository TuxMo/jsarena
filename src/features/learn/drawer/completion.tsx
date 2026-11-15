import { Link } from "react-router";
import { AppRoute } from "../../../app/routes/app-route";
import type { Lesson } from "../../../core/challenges/catalog";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { Course } from "../navigation/course";
export type CompletionProps = { readonly lesson: Lesson; readonly onBattle: () => void };
export function Completion({ lesson, onBattle }: CompletionProps) {
  const { challenge, variant } = lesson;
  const next = Course.STANDARD.after(challenge);
  return (
    <section className="completion">
      <h2>{EN.learn.complete}</h2>
      <p>{variant.explanation}</p>
      <div className="button-row">
        <button type="button" className="primary" onClick={onBattle}>
          {EN.learn.tryInBattle}
        </button>
        {next !== undefined && (
          <Link to={AppRoute.LEARN.child(next.id)}>
            {new Template(EN.learn.nextLesson).fill({ title: next.title })}
          </Link>
        )}
      </div>
    </section>
  );
}
