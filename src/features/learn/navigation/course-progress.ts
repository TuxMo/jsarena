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

class CourseProgressCore {
  private readonly _completedByTrack: ReadonlyMap<string, ReadonlySet<string>>;

  constructor(completedByTrack: ReadonlyMap<string, ReadonlySet<string>>) {
    this._completedByTrack = completedByTrack;
  }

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
    for (const [trackId, completed] of this._completedByTrack) {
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
    return new TrackProgress(trackId, this._completedByTrack.get(trackId) ?? new Set());
  }

  get completedByTrack(): ReadonlyMap<string, ReadonlySet<string>> {
    return this._completedByTrack;
  }

  withPassed(challengeId: string): CourseProgressCore {
    const track = TracksRegistry.INSTANCE.getLessonTrack(challengeId);
    if (!track) {
      return this;
    }
    const trackChallenges = new TrackChallenges(track);
    const challenge = trackChallenges.find(challengeId);
    if (!challenge) {
      return this;
    }
    const trackCompleted = new Set(this._completedByTrack.get(track.id) ?? []);
    trackCompleted.add(this.keyOf(challenge));
    const newMap = new Map(this._completedByTrack);
    newMap.set(track.id, trackCompleted);
    return new CourseProgressCore(newMap);
  }

  private keyOf(challenge: Challenge): string {
    return CompletionKey.of(challenge, CourseProgressData.INSTANCE.getJsLanguage()).value();
  }
}

export class CourseProgress {
  readonly #core: CourseProgressCore;

  constructor(completedByTrack: ReadonlyMap<string, ReadonlySet<string>>) {
    this.#core = new CourseProgressCore(completedByTrack);
  }

  isDone(challenge: Challenge): boolean {
    return this.#core.isDone(challenge);
  }

  doneCount(): number {
    return this.#core.doneCount();
  }

  forTrack(trackId: string): TrackProgress {
    return this.#core.forTrack(trackId);
  }

  withPassed(challengeId: string): CourseProgress {
    const newCore = this.#core.withPassed(challengeId);
    return new CourseProgress(newCore.completedByTrack);
  }
}

class TrackProgressCore {
  private readonly trackId: string;
  private readonly completed: ReadonlySet<string>;

  constructor(trackId: string, completed: ReadonlySet<string>) {
    this.trackId = trackId;
    this.completed = completed;
  }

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
    if (!track) {
      return 0;
    }
    return new TrackChallenges(track).count();
  }
}

export class TrackProgress {
  readonly #core: TrackProgressCore;

  constructor(trackId: string, completed: ReadonlySet<string>) {
    this.#core = new TrackProgressCore(trackId, completed);
  }

  isDone(challenge: Challenge): boolean {
    return this.#core.isDone(challenge);
  }

  doneCount(): number {
    return this.#core.doneCount();
  }

  next(): Challenge | undefined {
    return this.#core.next();
  }

  total(): number {
    return this.#core.total();
  }
}

export class CompletionLoader {
  constructor(private readonly progress: ProgressBook) {}
  start(deliver: (completedByTrack: ReadonlyMap<string, ReadonlySet<string>>) => void): void {
    const completed = this.progress.completedByTrack();
    void completed.then(deliver);
  }
}
