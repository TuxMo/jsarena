import { Link } from "react-router";
import { AppRoute } from "../../../app/routes/app-route";
import type { TrackLesson } from "../../../core/challenges/track-catalog";
import { TrackChallenges } from "../../../core/challenges/track-catalog";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";

export type CompletionProps = { readonly lesson: TrackLesson; readonly onBattle: () => void };

export class CompletionView {
  private readonly lesson: TrackLesson;
  private readonly onBattle: () => void;

  constructor(props: CompletionProps) {
    this.lesson = props.lesson;
    this.onBattle = props.onBattle;
  }

  render() {
    const { challenge, variant, track } = this.lesson;
    const trackChallenges = new TrackChallenges(track);
    const pos = track.positionOf(challenge.id);
    const nextId = track.lessonAt(pos + 1);
    const nextLink = nextId ? AppRoute.LEARN.learnLesson(track.id, nextId) : null;
    const nextTitle = nextId ? trackChallenges.find(nextId)?.title : "";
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
  return new CompletionView(props).render();
}
