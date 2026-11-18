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
    this.buildTracks();
  }

  private buildTracks(): void {
    const metas = this.data.getMeta();
    for (const meta of metas) {
      this.registerTrack(meta);
    }
  }

  private registerTrack(meta: (typeof trackMeta.tracks)[0]): void {
    const lessonIds = this.data.getLessons()[meta.id] ?? [];
    const track = new Track(TrackMeta.fromJson(meta), lessonIds);
    TracksRegistry.INSTANCE.register(track);
  }
}

class TrackIdentity {
  readonly id: string;
  readonly order: number;
  constructor(id: string, order: number) {
    this.id = id;
    this.order = order;
  }

  static create(meta: (typeof trackMeta.tracks)[0]): TrackIdentity {
    return new TrackIdentity(meta.id, meta.order);
  }
}

class TrackDisplay {
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  constructor(title: string, description: string, icon: string) {
    this.title = title;
    this.description = description;
    this.icon = icon;
  }

  static create(meta: (typeof trackMeta.tracks)[0]): TrackDisplay {
    return new TrackDisplay(meta.title, meta.description, meta.icon);
  }
}

class TrackDifficulty {
  readonly level: "beginner" | "intermediate" | "advanced";
  readonly estimatedHours: number;
  constructor(level: "beginner" | "intermediate" | "advanced", estimatedHours: number) {
    this.level = level;
    this.estimatedHours = estimatedHours;
  }

  static create(meta: (typeof trackMeta.tracks)[0]): TrackDifficulty {
    return new TrackDifficulty(
      meta.difficulty as "beginner" | "intermediate" | "advanced",
      meta.estimatedHours,
    );
  }
}

class TrackMetaData {
  readonly identity: TrackIdentity;
  readonly display: TrackDisplay;
  readonly _difficulty: TrackDifficulty;

  private constructor(identity: TrackIdentity, display: TrackDisplay, difficulty: TrackDifficulty) {
    this.identity = identity;
    this.display = display;
    this._difficulty = difficulty;
  }

  static fromJson(meta: (typeof trackMeta.tracks)[0]): TrackMetaData {
    return new TrackMetaData(
      TrackIdentity.create(meta),
      TrackDisplay.create(meta),
      TrackDifficulty.create(meta),
    );
  }

  get id(): string {
    return this.identity.id;
  }
  get order(): number {
    return this.identity.order;
  }
  get title(): string {
    return this.display.title;
  }
  get description(): string {
    return this.display.description;
  }
  get icon(): string {
    return this.display.icon;
  }
  get difficulty(): "beginner" | "intermediate" | "advanced" {
    return this._difficulty.level;
  }
  get estimatedHours(): number {
    return this._difficulty.estimatedHours;
  }
}

class TrackMeta {
  readonly data: TrackMetaData;

  private constructor(data: TrackMetaData) {
    this.data = data;
  }

  static fromJson(meta: (typeof trackMeta.tracks)[0]): TrackMeta {
    return new TrackMeta(TrackMetaData.fromJson(meta));
  }

  get id(): string {
    return this.data.id;
  }
  get title(): string {
    return this.data.title;
  }
  get description(): string {
    return this.data.description;
  }
  get icon(): string {
    return this.data.icon;
  }
  get order(): number {
    return this.data.order;
  }
  get difficulty(): "beginner" | "intermediate" | "advanced" {
    return this.data.difficulty;
  }
  get estimatedHours(): number {
    return this.data.estimatedHours;
  }
}

export type TrackLesson = {
  readonly challenge: Challenge;
  readonly variant: LessonVariant;
  readonly track: Track;
};

class TrackChallengesData {
  private readonly _track: Track;
  private readonly _challenges: Challenges;

  private constructor(track: Track) {
    this._track = track;
    this._challenges = this.buildChallenges(track);
  }

  static create(track: Track): TrackChallengesData {
    return new TrackChallengesData(track);
  }

  private buildChallenges(track: Track): Challenges {
    const allChallenges = Challenges.createAll();
    const found = track.lessonIds
      .map((id) => allChallenges.find(id))
      .filter((c): c is Challenge => c !== undefined);
    return Challenges.from(found);
  }

  get track(): Track {
    return this._track;
  }
  get challenges(): Challenges {
    return this._challenges;
  }

  positionOf(challengeId: string): number {
    return this._track.positionOf(challengeId);
  }

  lessonAt(position: number): string | undefined {
    return this._track.lessonAt(position);
  }

  count(): number {
    return this._track.count();
  }

  hasLesson(lessonId: string): boolean {
    return this._track.hasLesson(lessonId);
  }

  get trackMeta(): TrackMeta {
    return TrackMeta.fromJson(this._track.meta);
  }

  get lessonIds(): readonly string[] {
    return this._track.lessonIds;
  }
}

export class TrackChallenges {
  private readonly data: TrackChallengesData;

  constructor(track: Track) {
    this.data = TrackChallengesData.create(track);
  }

  get trackMeta(): TrackMeta {
    return this.data.trackMeta;
  }

  get lessonIds(): readonly string[] {
    return this.data.lessonIds;
  }

  count(): number {
    return this.data.count();
  }

  all(): readonly Challenge[] {
    return this.data.challenges.all();
  }

  find(id: string | undefined): Challenge | undefined {
    if (!this.data.hasLesson(id ?? "")) {
      return undefined;
    }
    return this.data.challenges.find(id);
  }

  variantFor(challenge: Challenge, language: LanguageId): LessonVariant | undefined {
    return this.data.challenges.variantFor(challenge, language);
  }

  lesson(id: string | undefined, language: LanguageId): TrackLesson | undefined {
    const challenge = this.find(id);
    if (!challenge) {
      return undefined;
    }
    const variant = this.variantFor(challenge, language);
    return variant ? { challenge, variant, track: this.data.track } : undefined;
  }

  positionOf(challenge: Challenge): number {
    return this.data.positionOf(challenge.id) + 1;
  }

  before(challenge: Challenge): Challenge | undefined {
    const pos = this.data.positionOf(challenge.id);
    if (pos === 0) {
      return undefined;
    }
    const prevId = this.data.lessonAt(pos - 1);
    return prevId ? this.data.challenges.find(prevId) : undefined;
  }

  after(challenge: Challenge): Challenge | undefined {
    const pos = this.data.positionOf(challenge.id);
    if (pos >= this.data.count() - 1) {
      return undefined;
    }
    const nextId = this.data.lessonAt(pos + 1);
    return nextId ? this.data.challenges.find(nextId) : undefined;
  }
}

class TrackCatalogInitializer {
  static readonly INSTANCE = new TrackCatalogInitializer();

  private constructor() {}

  initialize(): void {
    new TrackCatalogBuilder().build();
  }
}

class TrackCatalogBootstrap {
  private readonly initializer: TrackCatalogInitializer;

  constructor() {
    this.initializer = TrackCatalogInitializer.INSTANCE;
  }

  run(): void {
    this.initializer.initialize();
  }
}

const _trackCatalogBootstrap = new TrackCatalogBootstrap();
_trackCatalogBootstrap.run();
