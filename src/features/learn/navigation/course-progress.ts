import { TrackChallenges } from "../../../core/challenges/track-catalog";
import { TracksRegistry } from "../../../core/challenges/track-types";
import type { Challenge } from "../../../core/challenges/types";
import { Language } from "../../../core/contracts/strategy";
import { CompletionKey, type ProgressBook } from "../../../core/storage/progress";

class CourseProgressData {
  private readonly jsLanguage: string;

  private constructor() {
    this.jsLanguage = Language.JAVASCRIPT.name;
  }

  static readonly INSTANCE = new CourseProgressData();

  getJsLanguage(): string {
    return this.jsLanguage;
  }
}

export class CourseProgress {
  constructor(private readonly completedByTrack: ReadonlyMap<string, ReadonlySet<string>>) {}

  isDone(challenge: Challenge): boolean {
    const track = TracksRegistry.INSTANCE.getLessonTrack(challenge.id);
    if (!track) {
      return false;
    }
    const trackCompleted = this.completedByTrack.get(track.id);
    return trackCompleted?.has(this.keyOf(challenge)) ?? false;
  }

  doneCount(): number {
    let count = 0;
    for (const [trackId, completed] of this.completedByTrack) {
      const track = TracksRegistry.INSTANCE.find(trackId);
      if (!track) {
        continue;
      }
      const trackChallenges = new TrackChallenges(track);
      count += trackChallenges.all().filter((c) => completed.has(this.keyOf(c))).length;
    }
    return count;
  }

  forTrack(trackId: string): TrackProgress {
    return new TrackProgress(trackId, this.completedByTrack.get(trackId) ?? new Set());
  }

  withPassed(challengeId: string): CourseProgress {
    const track = TracksRegistry.INSTANCE.getLessonTrack(challengeId);
    if (!track) {
      return this;
    }
    const trackChallenges = new TrackChallenges(track);
    const challenge = trackChallenges.find(challengeId);
    if (!challenge) {
      return this;
    }
    const trackCompleted = new Set(this.completedByTrack.get(track.id) ?? []);
    trackCompleted.add(this.keyOf(challenge));
    const newMap = new Map(this.completedByTrack);
    newMap.set(track.id, trackCompleted);
    return new CourseProgress(newMap);
  }

  private keyOf(challenge: Challenge): string {
    return CompletionKey.of(challenge, CourseProgressData.INSTANCE.getJsLanguage()).value();
  }
}

export class TrackProgress {
  constructor(
    private readonly trackId: string,
    private readonly completed: ReadonlySet<string>,
  ) {}

  isDone(challenge: Challenge): boolean {
    return this.completed.has(CompletionKey.of(challenge, "javascript").value());
  }

  doneCount(): number {
    const track = TracksRegistry.INSTANCE.find(this.trackId);
    if (!track) {
      return 0;
    }
    const trackChallenges = new TrackChallenges(track);
    return trackChallenges.all().filter((c) => this.isDone(c)).length;
  }

  next(): Challenge | undefined {
    const track = TracksRegistry.INSTANCE.find(this.trackId);
    if (!track) {
      return undefined;
    }
    const trackChallenges = new TrackChallenges(track);
    return trackChallenges.all().find((c) => !this.isDone(c));
  }

  total(): number {
    const track = TracksRegistry.INSTANCE.find(this.trackId);
    return track ? new TrackChallenges(track).count() : 0;
  }
}

export class CompletionLoader {
  constructor(private readonly progress: ProgressBook) {}
  start(deliver: (completedByTrack: ReadonlyMap<string, ReadonlySet<string>>) => void): void {
    const completed = this.progress.completedByTrack();
    void completed.then(deliver);
  }
}
