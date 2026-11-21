import { Link } from "react-router";
import { AppRoute } from "../../app/routes/app-route";
import { type Track, TracksRegistry } from "../../core/challenges/track-types";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import type { CourseProgress } from "./navigation/course-progress";
import { useCourseProgress } from "./navigation/use-course-progress";

class TrackCardData {
  private readonly track: Track;
  private readonly progress: CourseProgress;

  constructor(track: Track, progress: CourseProgress) {
    this.track = track;
    this.progress = progress;
  }

  done(): number {
    const trackProgress = this.progress.forTrack(this.track.id);
    return trackProgress.doneCount();
  }

  total(): number {
    return this.track.count();
  }

  nextTitle(): string | undefined {
    const trackProgress = this.progress.forTrack(this.track.id);
    const next = trackProgress.next();
    return next?.title;
  }

  metadata() {
    return this.track.meta;
  }

  path(): string {
    return AppRoute.LEARN.learnTrack(this.track.id);
  }
}

export function TrackCard({
  track,
  progress,
}: {
  readonly track: Track;
  readonly progress: CourseProgress;
}) {
  const card = new TrackCardData(track, progress);
  const metadata = card.metadata();
  return (
    <Link className="track-card" to={card.path()}>
      <div className="track-icon" aria-hidden="true">
        {metadata.icon}
      </div>
      <div className="track-info">
        <h2>{metadata.title}</h2>
        <p className="track-desc">{metadata.description}</p>
        <div className="track-meta">
          <span className="difficulty">{metadata.difficulty}</span>
          <span className="estimate">~{metadata.estimatedHours}h</span>
        </div>
      </div>
      <div className="track-progress">
        <progress
          value={card.done()}
          max={card.total()}
          aria-label={`${card.done()} of ${card.total()} lessons completed`}
        />
        <span className="progress-text">
          {card.done()}/{card.total()}
        </span>
        {card.nextTitle() && (
          <span className="next-up">
            {EN.learn.nextUp}: {card.nextTitle()}
          </span>
        )}
      </div>
    </Link>
  );
}

export function TrackSelector() {
  const progress = useCourseProgress();
  const registry = TracksRegistry.INSTANCE;
  const tracks = registry.allTracks();
  return (
    <section className="track-selector">
      <PageHeading title={EN.learn.title} />
      <p className="lede">{EN.learn.intro}</p>
      <ol aria-label={EN.learn.tracks} className="track-list">
        {tracks.map((track) => (
          <li key={track.id}>
            <TrackCard track={track} progress={progress} />
          </li>
        ))}
      </ol>
    </section>
  );
}
