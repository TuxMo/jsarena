import type { LanguageId } from "../contracts/strategy";
import { Challenges } from "./catalog";
import trackLessons from "./track-lessons.json";
import { Track, TracksRegistry } from "./track-types";
import trackMeta from "./tracks.json";
import type { Challenge, LessonVariant } from "./types";

class TrackLessonData {
  private readonly lessons: Record<string, readonly string[]>;
  private readonly meta: typeof trackMeta.tracks;

  private constructor() {
    this.lessons = trackLessons.trackLessons;
    this.meta = trackMeta.tracks;
  }

  static readonly INSTANCE = new TrackLessonData();

  getLessons(): Record<string, readonly string[]> {
    return this.lessons;
  }

  getMeta(): typeof trackMeta.tracks {
    return this.meta;
  }
}

export class TrackCatalogBuilder {
  private readonly data: TrackLessonData;

  constructor() {
    this.data = TrackLessonData.INSTANCE;
  }

  build(): void {
    for (const meta of this.data.getMeta()) {
      const lessonIds = this.data.getLessons()[meta.id] ?? [];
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

  static fromJson(meta: (typeof trackMeta.tracks)[0]): TrackMeta {
    return new TrackMeta(meta);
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
    this.challenges = this.buildChallenges(track);
  }

  private buildChallenges(track: Track): Challenges {
    const found = track.lessonIds
      .map((id) => Challenges.ALL.find(id))
      .filter((c): c is Challenge => c !== undefined);
    return Challenges.of(found);
  }

  get trackMeta(): TrackMeta {
    return TrackMeta.fromJson(this.track.meta);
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
    if (!challenge) {
      return undefined;
    }
    const variant = this.variantFor(challenge, language);
    return variant ? { challenge, variant, track: this.track } : undefined;
  }

  positionOf(challenge: Challenge): number {
    return this.track.positionOf(challenge.id) + 1;
  }

  before(challenge: Challenge): Challenge | undefined {
    const pos = this.track.positionOf(challenge.id);
    if (pos === 0) {
      return undefined;
    }
    const prevId = this.track.lessonAt(pos - 1);
    return prevId ? this.challenges.find(prevId) : undefined;
  }

  after(challenge: Challenge): Challenge | undefined {
    const pos = this.track.positionOf(challenge.id);
    if (pos >= this.track.count() - 1) {
      return undefined;
    }
    const nextId = this.track.lessonAt(pos + 1);
    return nextId ? this.challenges.find(nextId) : undefined;
  }
}

class TrackCatalogBootstrap {
  private readonly builder: TrackCatalogBuilder;

  constructor() {
    this.builder = new TrackCatalogBuilder();
  }

  initialize(): void {
    this.builder.build();
  }
}

new TrackCatalogBootstrap().initialize();
