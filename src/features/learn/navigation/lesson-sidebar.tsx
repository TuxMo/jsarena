import { TrackChallenges } from "../../../core/challenges/track-catalog";
import { TracksRegistry } from "../../../core/challenges/track-types";
import EN from "../../../core/ui/locale/en.json";
import { LessonLink } from "./lesson-link";
import { useCourseProgress } from "./use-course-progress";

export type LessonSidebarProps = {
  readonly currentId: string;
  readonly trackId: string;
  readonly passed?: boolean | undefined;
};

export function LessonSidebar({ currentId, trackId, passed = false }: LessonSidebarProps) {
  const stored = useCourseProgress();
  const track = TracksRegistry.INSTANCE.find(trackId);
  if (!track) {
    return null;
  }
  const trackChallenges = new TrackChallenges(track);
  const progress = passed ? stored.withPassed(currentId) : stored;
  const trackProgress = progress.forTrack(trackId);
  const title = track.meta.title;
  return (
    <nav className="card lesson-nav" aria-label={EN.learn.lessons}>
      <p className="lesson-nav-title">{title}</p>
      <ol>
        {trackChallenges.all().map((challenge) => (
          <li key={challenge.id}>
            <LessonLink
              challenge={challenge}
              trackId={trackId}
              current={challenge.id === currentId}
              done={trackProgress.isDone(challenge)}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}
