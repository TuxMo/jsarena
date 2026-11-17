import { Link } from "react-router";
import { AppRoute } from "../../app/routes/app-route";
import { type Track, TracksRegistry } from "../../core/challenges/track-types";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import type { CourseProgress } from "./navigation/course-progress";
import { useCourseProgress } from "./navigation/use-course-progress";

export function TrackSelector() {
  const progress = useCourseProgress();
  return (
    <section className="track-selector">
      <PageHeading title={EN.learn.title} />
      <p className="lede">{EN.learn.intro}</p>
      <ol aria-label={EN.learn.tracks} className="track-list">
        {TracksRegistry.INSTANCE.allTracks().map((track) => (
          <li key={track.meta.id}>
            <TrackCard track={track} progress={progress} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function TrackCard({
  track,
  progress,
}: {
  readonly track: Track;
  readonly progress: CourseProgress;
}) {
  const trackProgress = progress.forTrack(track.meta.id);
  const done = trackProgress.doneCount();
  const total = track.count();
  const nextLesson = trackProgress.next();
  return (
    <Link className="track-card" to={AppRoute.LEARN.learnTrack(track.meta.id)}>
      <div className="track-icon" aria-hidden="true">
        {track.meta.icon}
      </div>
      <div className="track-info">
        <h3>{track.meta.title}</h3>
        <p className="track-desc">{track.meta.description}</p>
        <div className="track-meta">
          <span className="difficulty">{track.meta.difficulty}</span>
          <span className="estimate">~{track.meta.estimatedHours}h</span>
        </div>
      </div>
      <div className="track-progress">
        <progress value={done} max={total} aria-label={`${done} of ${total} lessons completed`} />
        <span className="progress-text">
          {done}/{total}
        </span>
        {nextLesson && (
          <span className="next-up">
            {EN.learn.nextUp}: {nextLesson.title}
          </span>
        )}
      </div>
    </Link>
  );
}
