import { TrackChallenges } from "../../../core/challenges/track-catalog";
import { type Track, TracksRegistry } from "../../../core/challenges/track-types";
import EN from "../../../core/ui/locale/en.json";
import type { CourseProgress, TrackProgress } from "./course-progress";
import { LessonLink } from "./lesson-link";
import { useCourseProgress } from "./use-course-progress";

export type LessonSidebarProps = {
  readonly currentId: string;
  readonly trackId: string;
  readonly passed?: boolean | undefined;
};

class LessonSidebarData {
  private readonly props: LessonSidebarProps;
  private readonly stored: CourseProgress;

  constructor(props: LessonSidebarProps, stored: CourseProgress) {
    this.props = props;
    this.stored = stored;
  }

  track(): Track | undefined {
    const registry = TracksRegistry.INSTANCE;
    return registry.find(this.props.trackId);
  }

  progress(): TrackProgress {
    const progress = this.props.passed ? this.stored.withPassed(this.props.currentId) : this.stored;
    return progress.forTrack(this.props.trackId);
  }

  challenges(track: Track): TrackChallenges {
    return new TrackChallenges(track);
  }

  currentId(): string {
    return this.props.currentId;
  }

  trackId(): string {
    return this.props.trackId;
  }
}

export function LessonSidebar(props: LessonSidebarProps) {
  const stored = useCourseProgress();
  return <LessonSidebarView data={new LessonSidebarData(props, stored)} />;
}

export function LessonSidebarView({ data }: { readonly data: LessonSidebarData }) {
  const track = data.track();
  if (!track) {
    return null;
  }
  return <LessonSidebarLinks data={data} track={track} progress={data.progress()} />;
}

export function LessonSidebarLinks({
  data,
  track,
  progress,
}: {
  readonly data: LessonSidebarData;
  readonly track: Track;
  readonly progress: TrackProgress;
}) {
  const challenges = data.challenges(track);
  const lessons = challenges.all();
  const metadata = track.meta;
  return (
    <nav className="card lesson-nav" aria-label={EN.learn.lessons}>
      <p className="lesson-nav-title">{metadata.title}</p>
      <ol>
        {lessons.map((challenge) => (
          <li key={challenge.id}>
            <LessonLink
              challenge={challenge}
              trackId={data.trackId()}
              current={challenge.id === data.currentId()}
              done={progress.isDone(challenge)}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}
