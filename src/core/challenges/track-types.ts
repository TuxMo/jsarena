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
}

export class TracksRegistry {
  private readonly all: Track[] = [];

  static readonly INSTANCE = new TracksRegistry();

  private constructor() {}

  register(track: Track): void {
    if (!this.all.some((t) => t.meta.id === track.meta.id)) {
      this.all.push(track);
    }
    this.all.sort((a, b) => a.meta.order - b.meta.order);
  }

  find(id: string): Track | undefined {
    return this.all.find((t) => t.meta.id === id);
  }

  getLessonTrack(lessonId: string): Track | undefined {
    return this.all.find((t) => t.hasLesson(lessonId));
  }

  allTracks(): readonly Track[] {
    return this.all;
  }
}
