import { Link } from "react-router";
import { AppRoute } from "../../app/routes/app-route";
import { AppearanceGenerator } from "../../core/appearance/generator";
import { TrackChallenges } from "../../core/challenges/track-catalog";
import { type Track, TracksRegistry } from "../../core/challenges/track-types";
import type { Challenge } from "../../core/challenges/types";
import EN from "../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import { PageHeading } from "../../core/ui/page-header";
import { Template } from "../../core/ui/text/template";
import type { CourseProgress, TrackProgress } from "./navigation/course-progress";
import { useCourseProgress } from "./navigation/use-course-progress";

export type TileProps = {
  readonly challenge: Challenge;
  readonly position: number;
  readonly done: boolean;
  readonly next: boolean;
};

class LessonListData {
  private readonly trackId: string;
  private readonly courseProgress: CourseProgress;

  constructor(trackId: string, courseProgress: CourseProgress) {
    this.trackId = trackId;
    this.courseProgress = courseProgress;
  }

  track(): Track | undefined {
    const registry = TracksRegistry.INSTANCE;
    return registry.find(this.trackId);
  }

  challenges(track: Track): TrackChallenges {
    return new TrackChallenges(track);
  }

  progress(): TrackProgress {
    return this.courseProgress.forTrack(this.trackId);
  }
}

class TrackHeaderData {
  private readonly track: Track;
  private readonly progress: TrackProgress;

  constructor(track: Track, progress: TrackProgress) {
    this.track = track;
    this.progress = progress;
  }

  next(): Challenge | undefined {
    return this.progress.next();
  }

  count(total: number): string {
    return new Template(EN.learn.courseProgress).fill({ done: this.progress.doneCount(), total });
  }

  nextPath(next: Challenge): string {
    return AppRoute.LEARN.learnLesson(this.track.id, next.id);
  }

  title(): string {
    const metadata = this.track.meta;
    return metadata.title;
  }

  description(): string {
    const metadata = this.track.meta;
    return metadata.description;
  }
}

class LessonAction {
  constructor(
    private readonly done: boolean,
    private readonly next: boolean,
  ) {}

  label(): string {
    if (this.done) {
      return EN.learn.reviewLesson;
    }
    return this.next ? EN.learn.continueLesson : EN.learn.startLesson;
  }
}

export function LessonList({ trackId }: { readonly trackId: string }) {
  const progress = useCourseProgress();
  return <LessonListContent trackId={trackId} progress={progress} />;
}

export function LessonListContent({
  trackId,
  progress,
}: {
  readonly trackId: string;
  readonly progress: CourseProgress;
}) {
  const data = new LessonListData(trackId, progress);
  return <LessonListDataView data={data} />;
}

export function LessonListDataView({ data }: { readonly data: LessonListData }) {
  const track = data.track();
  if (!track) {
    return null;
  }
  return (
    <LessonListView track={track} progress={data.progress()} challenges={data.challenges(track)} />
  );
}

export function LessonListView({
  track,
  progress,
  challenges,
}: {
  readonly track: Track;
  readonly progress: TrackProgress;
  readonly challenges: TrackChallenges;
}) {
  const next = progress.next();
  const lessons = challenges.all();
  const metadata = track.meta;
  return (
    <section className="lesson-list">
      <TrackTitleRail track={track} />
      <TrackHeader track={track} progress={progress} trackChallenges={challenges} />
      <ol aria-label={EN.learn.lessons}>
        {lessons.map((challenge, index) => (
          <li key={challenge.id}>
            <LessonTile
              trackId={track.id}
              trackSeed={metadata.appearanceSeed}
              challenge={challenge}
              position={index + 1}
              done={progress.isDone(challenge)}
              next={challenge === next}
            />
          </li>
        ))}
      </ol>
      <TrackFooter track={track} next={next} />
    </section>
  );
}

export function TrackFooter({
  track,
  next,
}: {
  readonly track: Track;
  readonly next: Challenge | undefined;
}) {
  const nextLabel = next ? new Template(EN.learn.nextStep).fill({ title: next.title }) : undefined;
  return (
    <nav className="track-footer" aria-label={EN.learn.tracks}>
      <Link to={AppRoute.LEARN.path()}>← {EN.learn.tracks}</Link>
      {next && <Link to={AppRoute.LEARN.learnLesson(track.id, next.id)}>{nextLabel}</Link>}
    </nav>
  );
}

export function TrackTitleRail({ track }: { readonly track: Track }) {
  const metadata = track.meta;
  return (
    <header className="track-title-rail">
      <PageHeading title={metadata.title} />
      <p>{metadata.description}</p>
    </header>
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
  const data = new TrackHeaderData(track, progress);
  const next = data.next();
  const total = trackChallenges.count();
  const count = data.count(total);
  return (
    <header className="card course-header">
      <Link className="back-to-tracks" to={AppRoute.LEARN.path()}>
        ← {EN.learn.tracks}
      </Link>
      <div className="track-header-content">
        <TrackGuide track={track} />
        <h2>{data.title()}</h2>
        <p className="lede">{data.description()}</p>
        {next && (
          <Link
            aria-label={new Template(EN.learn.continue).fill({ title: next.title })}
            className="call-to-action"
            to={data.nextPath(next)}
          >
            {EN.learn.continueLesson}
          </Link>
        )}
      </div>
      <p className="course-count">{count}</p>
      <progress aria-label={count} value={progress.doneCount()} max={total} />
    </header>
  );
}

export function TrackGuide({ track }: { readonly track: Track }) {
  const metadata = track.meta;
  const generator = AppearanceGenerator.CURRENT;
  return (
    <MonsterPortrait name={metadata.title} appearance={generator.create(metadata.appearanceSeed)} />
  );
}

export function LessonTile({
  trackId,
  trackSeed,
  challenge,
  position,
  done,
  next,
}: TileProps & { readonly trackId: string; readonly trackSeed: number }) {
  const label = challenge.title;
  const className = next ? "lesson-card next" : "lesson-card";
  const path = AppRoute.LEARN.learnLesson(trackId, challenge.id);
  const action = new LessonAction(done, next);
  return (
    <Link className={className} to={path}>
      <span className="lesson-position">{position}</span>
      <LessonGuide challenge={challenge} seed={trackSeed + position} />
      <span className="lesson-copy">
        <strong>{label}</strong>
        <span>{challenge.concept}</span>
        {done && <span className="badge done">{EN.learn.completed}</span>}
        {next && <span className="badge next">{EN.learn.nextUp}</span>}
      </span>
      <span className="lesson-action">{action.label()}</span>
    </Link>
  );
}

export function LessonGuide({
  challenge,
  seed,
}: {
  readonly challenge: Challenge;
  readonly seed: number;
}) {
  const appearance = AppearanceGenerator.CURRENT.create(seed);
  return (
    <span className="lesson-guide">
      <MonsterPortrait name={`${challenge.title} guide`} appearance={appearance} />
    </span>
  );
}
