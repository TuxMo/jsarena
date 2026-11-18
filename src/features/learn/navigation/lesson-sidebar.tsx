import { TrackChallenges } from "../../../core/challenges/track-catalog";
import { type Track, TracksRegistry } from "../../../core/challenges/track-types";
import EN from "../../../core/ui/locale/en.json";
import type { TrackProgress } from "./course-progress";
import { LessonLink } from "./lesson-link";
import { useCourseProgress } from "./use-course-progress";

export type LessonSidebarProps = {
  readonly currentId: string;
  readonly trackId: string;
  readonly passed?: boolean | undefined;
};

function getTrack(trackId: string) {
  return TracksRegistry.INSTANCE.find(trackId);
}

function getTrackChallenges(track: Track) {
  return new TrackChallenges(track);
}

function getProgress(
  stored: ReturnType<typeof useCourseProgress>,
  passed: boolean,
  currentId: string,
) {
  return passed ? stored.withPassed(currentId) : stored;
}

function renderSidebar({
  track,
  trackProgress,
  currentId,
  trackId,
}: {
  track: Track;
  trackProgress: TrackProgress;
  currentId: string;
  trackId: string;
}) {
  const trackChallenges = getTrackChallenges(track);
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

export function LessonSidebar({ currentId, trackId, passed = false }: LessonSidebarProps) {
  const stored = useCourseProgress();
  const track = getTrack(trackId);
  if (!track) {
    return null;
  }
  const progress = getProgress(stored, passed, currentId);
  const trackProgress = progress.forTrack(trackId);
  return renderSidebar({ track, trackProgress, currentId, trackId });
}
