export interface TrackMeta {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  readonly order: number;
  readonly difficulty: "beginner" | "intermediate" | "advanced";
  readonly estimatedHours: number;
}

export interface TrackLessons {
  readonly [trackId: string]: readonly string[];
}

export class Track {
  constructor(
    public readonly meta: TrackMeta,
    public readonly lessonIds: readonly string[],
  ) {}

  count(): number {
    return this.lessonIds.length;
  }

  hasLesson(lessonId: string): boolean {
    return this.lessonIds.includes(lessonId);
  }

  positionOf(lessonId: string): number {
    return this.lessonIds.indexOf(lessonId);
  }

  lessonAt(position: number): string | undefined {
    return this.lessonIds[position];
  }

  get id(): string {
    return this.meta.id;
  }

  get order(): number {
    return this.meta.order;
  }
}

export class TracksRegistry {
  private readonly all: Track[] = [];

  static readonly INSTANCE = new TracksRegistry();

  private constructor() {}

  register(track: Track): void {
    if (!this.all.some((t) => t.id === track.id)) {
      this.all.push(track);
    }
    this.all.sort((a, b) => a.order - b.order);
  }

  find(id: string): Track | undefined {
    return this.all.find((t) => t.id === id);
  }

  getLessonTrack(lessonId: string): Track | undefined {
    return this.all.find((t) => t.hasLesson(lessonId));
  }

  static getLessonTrack(lessonId: string): Track | undefined {
    return TracksRegistry.INSTANCE.getLessonTrack(lessonId);
  }

  allTracks(): readonly Track[] {
    return this.all;
  }
}
