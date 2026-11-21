import { Link } from "react-router";
import { AppRoute } from "../../../app/routes/app-route";
import type { TrackLesson } from "../../../core/challenges/track-catalog";
import { TrackChallenges } from "../../../core/challenges/track-catalog";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";

export type CompletionProps = { readonly lesson: TrackLesson; readonly onBattle: () => void };

class CompletionNavigation {
  private readonly lesson: TrackLesson;

  constructor(lesson: TrackLesson) {
    this.lesson = lesson;
  }

  link(): string | undefined {
    const { challenge, track } = this.lesson;
    const nextId = track.lessonAt(track.positionOf(challenge.id) + 1);
    return nextId ? AppRoute.LEARN.learnLesson(track.id, nextId) : undefined;
  }

  title(): string | undefined {
    const { challenge, track } = this.lesson;
    const nextId = track.lessonAt(track.positionOf(challenge.id) + 1);
    const challenges = new TrackChallenges(track);
    const next = nextId ? challenges.find(nextId) : undefined;
    return next?.title;
  }
}

export class CompletionView {
  private readonly lesson: TrackLesson;
  private readonly onBattle: () => void;

  constructor(props: CompletionProps) {
    this.lesson = props.lesson;
    this.onBattle = props.onBattle;
  }

  render() {
    const { variant } = this.lesson;
    const navigation = new CompletionNavigation(this.lesson);
    const nextLink = navigation.link();
    const nextTitle = navigation.title();
    return (
      <section className="completion">
        <h2>{EN.learn.complete}</h2>
        <p>{variant.explanation}</p>
        <div className="button-row">
          <button type="button" className="primary" onClick={this.onBattle}>
            {EN.learn.tryInBattle}
          </button>
          {nextLink && nextTitle && (
            <Link to={nextLink}>
              {new Template(EN.learn.nextLesson).fill({ title: nextTitle })}
            </Link>
          )}
        </div>
      </section>
    );
  }
}

export function Completion(props: CompletionProps) {
  return <>{new CompletionView(props).render()}</>;
}
