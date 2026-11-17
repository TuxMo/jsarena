import type { LanguageId } from "../contracts/strategy";
import { Challenges } from "./catalog";
import trackLessons from "./track-lessons.json";
import { Track, TracksRegistry } from "./track-types";
import trackMeta from "./tracks.json";
import type { Challenge, LessonVariant } from "./types";

const TRACK_LESSONS: Record<string, readonly string[]> = trackLessons.trackLessons;

export class TrackCatalogBuilder {
  build(): void {
    for (const meta of trackMeta.tracks) {
      const lessonIds = TRACK_LESSONS[meta.id] ?? [];
      const track = new Track(meta as TrackMeta, lessonIds);
      TracksRegistry.INSTANCE.register(track);
    }
  }
}

class TrackMeta {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  readonly order: number;
  readonly difficulty: "beginner" | "intermediate" | "advanced";
  readonly estimatedHours: number;
  constructor(meta: {
    id: string;
    title: string;
    description: string;
    icon: string;
    order: number;
    difficulty: string;
    estimatedHours: number;
  }) {
    this.id = meta.id;
    this.title = meta.title;
    this.description = meta.description;
    this.icon = meta.icon;
    this.order = meta.order;
    this.difficulty = meta.difficulty as "beginner" | "intermediate" | "advanced";
    this.estimatedHours = meta.estimatedHours;
  }
}

export type TrackLesson = {
  readonly challenge: Challenge;
  readonly variant: LessonVariant;
  readonly track: Track;
};

export class TrackChallenges {
  private readonly track: Track;
  private readonly challenges: Challenges;

  constructor(track: Track) {
    this.track = track;
    const foundChallenges = track.lessonIds
      .map((id) => Challenges.ALL.find(id))
      .filter((c): c is Challenge => c !== undefined);
    this.challenges = Challenges.of(foundChallenges);
  }

  get trackMeta(): TrackMeta {
    return new TrackMeta(this.track.meta);
  }

  get lessonIds(): readonly string[] {
    return this.track.lessonIds;
  }

  count(): number {
    return this.track.count();
  }

  all(): readonly Challenge[] {
    return this.challenges.all();
  }

  find(id: string | undefined): Challenge | undefined {
    if (!this.track.hasLesson(id ?? "")) {
      return undefined;
    }
    return this.challenges.find(id);
  }

  variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
    return this.challenges.variantFor(challenge, language);
  }

  lesson(id: string | undefined, language: LanguageId): TrackLesson | undefined {
    const challenge = this.find(id);
    const variant = challenge && this.variantFor(challenge, language);
    return challenge && variant && { challenge, variant, track: this.track };
  }

  positionOf(challenge: Challenge): number {
    return this.track.positionOf(challenge.id) + 1;
  }

  before(challenge: Challenge): Challenge | undefined {
    const pos = this.track.positionOf(challenge.id);
    if (pos > 0) {
      const prevId = this.track.lessonAt(pos - 1);
      if (prevId) {
        return this.challenges.find(prevId);
      }
    }
    return undefined;
  }

  after(challenge: Challenge): Challenge | undefined {
    const pos = this.track.positionOf(challenge.id);
    if (pos < this.track.count() - 1) {
      const nextId = this.track.lessonAt(pos + 1);
      if (nextId) {
        return this.challenges.find(nextId);
      }
    }
    return undefined;
  }
}

new TrackCatalogBuilder().build();
