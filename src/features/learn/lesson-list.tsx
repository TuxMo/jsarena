import { useEffect, useState } from "react";
import { Link } from "react-router";
import { lessonPath } from "../../app/routes";
import { useServices } from "../../app/services";
import { CHALLENGES } from "../../core/challenges/catalog";
import { DEFAULT_LANGUAGE } from "../../core/contracts/strategy";
import { completionKey } from "../../core/storage/progress";
import { EN } from "../../core/ui/locale/en";
import { PageHeading } from "../../core/ui/page-header";

export function LessonList() {
  const { progress } = useServices();
  const [completed, setCompleted] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    void progress.completed().then(setCompleted);
  }, [progress]);

  return (
    <section className="lesson-list">
      <PageHeading title={EN.learn.title} />
      <p className="lede">{EN.learn.intro}</p>
      <ol aria-label={EN.learn.lessons}>
        {CHALLENGES.map((challenge) => (
          <li key={challenge.id}>
            <Link className="lesson-card" to={lessonPath(challenge.id)}>
              <strong>{challenge.title}</strong>
              <span>{challenge.concept}</span>
              {completed.has(completionKey(challenge, DEFAULT_LANGUAGE)) && (
                <span className="badge">{EN.learn.completed}</span>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
