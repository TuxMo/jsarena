import { Link } from "react-router";
import { AppRoute } from "../../app/routes/app-route";
import { TrackChallenges } from "../../core/challenges/track-catalog";
import { type Track, TracksRegistry } from "../../core/challenges/track-types";
import type { Challenge } from "../../core/challenges/types";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { Template } from "../../core/ui/text/template";
import type { TrackProgress } from "./navigation/course-progress";
import { useCourseProgress } from "./navigation/use-course-progress";

export type TileProps = {
  readonly challenge: Challenge;
  readonly position: number;
  readonly done: boolean;
  readonly next: boolean;
};

export function LessonList({ trackId }: { readonly trackId: string }) {
  const progress = useCourseProgress();
  const track = TracksRegistry.INSTANCE.find(trackId);
  if (!track) {
    return null;
  }
  const trackChallenges = new TrackChallenges(track);
  const trackProgress = progress.forTrack(trackId);
  const next = trackProgress.next();
  return (
    <section className="lesson-list">
      <TrackHeader track={track} progress={trackProgress} trackChallenges={trackChallenges} />
      <ol aria-label={EN.learn.lessons}>
        {trackChallenges.all().map((challenge, index) => (
          <li key={challenge.id}>
            <LessonTile
              trackId={trackId}
              challenge={challenge}
              position={index + 1}
              done={trackProgress.isDone(challenge)}
              next={challenge === next}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TrackHeader({
  track,
  progress,
  trackChallenges,
}: {
  readonly track: Track;
  readonly progress: TrackProgress;
  readonly trackChallenges: TrackChallenges;
}) {
  const next = progress.next();
  const total = trackChallenges.count();
  const count = new Template(EN.learn.courseProgress).fill({ done: progress.doneCount(), total });
  return (
    <header className="card course-header">
      <Link className="back-to-tracks" to={AppRoute.LEARN.path()}>
        ← {EN.learn.tracks}
      </Link>
      <div className="track-header-content">
        <PageHeading title={track.meta.title} />
        <p className="lede">{track.meta.description}</p>
        {next !== undefined && (
          <Link className="call-to-action" to={AppRoute.LEARN.learnLesson(track.id, next.id)}>
            {new Template(EN.learn.continue).fill({ title: next.title })}
          </Link>
        )}
      </div>
      <p className="course-count">{count}</p>
      <progress aria-label={count} value={progress.doneCount()} max={total} />
    </header>
  );
}

export function LessonTile({
  trackId,
  challenge,
  position,
  done,
  next,
}: TileProps & { readonly trackId: string }) {
  const label = new Template(EN.learn.numbered).fill({ position, title: challenge.title });
  const className = next ? "lesson-card next" : "lesson-card";
  return (
    <Link className={className} to={AppRoute.LEARN.learnLesson(trackId, challenge.id)}>
      <strong>{label}</strong>
      <span>{challenge.concept}</span>
      {done && <span className="badge done">{EN.learn.completed}</span>}
      {next && <span className="badge next">{EN.learn.nextUp}</span>}
    </Link>
  );
}
