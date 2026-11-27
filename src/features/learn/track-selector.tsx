import { Link } from "react-router";
import { AppRoute } from "../../app/routes/app-route";
import { AppearanceGenerator } from "../../core/appearance/generator";
import { type Track, TracksRegistry } from "../../core/challenges/track-types";
import EN from "../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import { PageHeading } from "../../core/ui/page-header";
import { Template } from "../../core/ui/text/template";
import type { CourseProgress } from "./navigation/course-progress";
import { useCourseProgress } from "./navigation/use-course-progress";
import "./styles.css";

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

  action(): string {
    const title = this.metadata().title;
    return new Template(this.actionTemplate()).fill({ title });
  }

  private actionTemplate(): string {
    if (this.done() === 0) {
      return EN.learn.startTrack;
    }
    if (this.nextTitle()) {
      return EN.learn.continueTrack;
    }
    return EN.learn.reviewTrack;
  }
}

class TrackResume {
  constructor(
    private readonly card: TrackCardData,
    private readonly lessonPath: string,
  ) {}

  path(): string {
    return this.lessonPath;
  }

  label(): string {
    const metadata = this.card.metadata();
    return new Template(EN.learn.continueLearning).fill({ title: metadata.title });
  }

  data(): TrackCardData {
    return this.card;
  }
}

class TrackRecommendation {
  constructor(private readonly progress: CourseProgress) {}

  resume(): TrackResume | undefined {
    const registry = TracksRegistry.INSTANCE;
    const tracks = registry.allTracks();
    const resumes = tracks.map((track) => this.resumeFor(track));
    return resumes.find((resume) => resume !== undefined);
  }

  private resumeFor(track: Track): TrackResume | undefined {
    const progress = this.progress.forTrack(track.id);
    const next = progress.doneCount() === 0 ? undefined : progress.next();
    const path = next ? AppRoute.LEARN.learnLesson(track.id, next.id) : undefined;
    return path ? new TrackResume(new TrackCardData(track, this.progress), path) : undefined;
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
  const generator = AppearanceGenerator.CURRENT;
  const appearance = generator.create(metadata.appearanceSeed);
  return (
    <article className="track-card">
      <div className="track-icon" aria-hidden="true">
        {metadata.icon}
      </div>
      <MonsterPortrait name={metadata.title} appearance={appearance} />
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
      <Link className="call-to-action track-action" to={card.path()}>
        {card.action()}
      </Link>
    </article>
  );
}

export function ContinueLearning({ progress }: { readonly progress: CourseProgress }) {
  const recommendation = new TrackRecommendation(progress);
  const resume = recommendation.resume();
  if (!resume) {
    return null;
  }
  return (
    <div className="learning-resume">
      <ResumeCard resume={resume} />
      <LearningSummary progress={progress} />
    </div>
  );
}

export function ResumeCard({ resume }: { readonly resume: TrackResume }) {
  const card = resume.data();
  const metadata = card.metadata();
  const appearance = AppearanceGenerator.CURRENT.create(metadata.appearanceSeed);
  const progress = new Template(EN.learn.courseProgress).fill({
    done: card.done(),
    total: card.total(),
  });
  return (
    <Link aria-label={resume.label()} className="continue-learning" to={resume.path()}>
      <MonsterPortrait name={metadata.title} appearance={appearance} />
      <strong>{EN.learn.resumeTitle}</strong>
      <h2>{metadata.title}</h2>
      <span className="resume-next">{card.nextTitle()}</span>
      <span className="resume-progress">{progress}</span>
      <b>{EN.learn.continueLesson}</b>
    </Link>
  );
}

export function LearningSummary({ progress }: { readonly progress: CourseProgress }) {
  const done = progress.doneCount();
  const lessons = new Template(
    done === 1 ? EN.learn.lessonCompleted : EN.learn.lessonsCompleted,
  ).fill({ done });
  const tracks = new Template(EN.learn.tracksExplored).fill({
    done: progress.exploredCount(),
    total: TracksRegistry.INSTANCE.allTracks().length,
  });
  return (
    <aside className="learning-summary">
      <span>{lessons}</span>
      <span className="summary-track">{tracks}</span>
    </aside>
  );
}

export function TrackSelector() {
  const progress = useCourseProgress();
  const registry = TracksRegistry.INSTANCE;
  const tracks = registry.allTracks();
  return (
    <section className="track-selector">
      <header className="track-selector-header">
        <PageHeading title={EN.learn.title} />
        <p className="lede">{EN.learn.intro}</p>
      </header>
      <ContinueLearning progress={progress} />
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
