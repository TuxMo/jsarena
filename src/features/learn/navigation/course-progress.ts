import { TrackChallenges } from "../../../core/challenges/track-catalog";
import { TracksRegistry } from "../../../core/challenges/track-types";
import type { Challenge } from "../../../core/challenges/types";
import { Language } from "../../../core/contracts/strategy";
import { CompletionKey, type ProgressBook } from "../../../core/storage/progress";

export class CourseProgress {
  private readonly completed: ReadonlyMap<string, ReadonlySet<string>>;

  constructor(completed: ReadonlyMap<string, ReadonlySet<string>>) {
    this.completed = completed;
  }

  doneCount(): number {
    let total = 0;
    for (const [trackId, keys] of this.completed) {
      total += new TrackProgress(trackId, keys).doneCount();
    }
    return total;
  }

  exploredCount(): number {
    const registry = TracksRegistry.INSTANCE;
    const tracks = registry.allTracks();
    const explored = tracks.filter((track) => this.hasProgress(track.id));
    return explored.length;
  }

  forTrack(trackId: string): TrackProgress {
    return new TrackProgress(trackId, this.completed.get(trackId) ?? new Set());
  }

  withPassed(challengeId: string): CourseProgress {
    const registry = TracksRegistry.INSTANCE;
    const track = registry.getLessonTrack(challengeId);
    return track ? this.withTrackPassed(track.id, challengeId) : this;
  }

  private withTrackPassed(trackId: string, challengeId: string): CourseProgress {
    const keys = new Set(this.completed.get(trackId) ?? []);
    keys.add(`${challengeId}@1:${Language.JAVASCRIPT.name}`);
    const updated = new Map(this.completed);
    updated.set(trackId, keys);
    return new CourseProgress(updated);
  }

  private hasProgress(trackId: string): boolean {
    const progress = this.forTrack(trackId);
    return progress.doneCount() > 0;
  }
}

export class TrackProgress {
  private readonly trackId: string;
  private readonly completed: ReadonlySet<string>;

  constructor(trackId: string, completed: ReadonlySet<string>) {
    this.trackId = trackId;
    this.completed = completed;
  }

  isDone(challenge: Challenge): boolean {
    const key = CompletionKey.of(challenge, Language.JAVASCRIPT.name);
    return this.completed.has(key.value());
  }

  doneCount(): number {
    const completed = this.all().filter((challenge) => this.isDone(challenge));
    return completed.length;
  }

  next(): Challenge | undefined {
    return this.all().find((challenge) => !this.isDone(challenge));
  }

  total(): number {
    return this.all().length;
  }

  private all(): readonly Challenge[] {
    const registry = TracksRegistry.INSTANCE;
    const track = registry.find(this.trackId);
    return track ? new TrackChallenges(track).all() : [];
  }
}

export class CompletionLoader {
  constructor(private readonly progress: ProgressBook) {}

  start(deliver: (completed: ReadonlyMap<string, ReadonlySet<string>>) => void): void {
    const completed = this.progress.completedByTrack();
    void completed.then(deliver);
  }
}
