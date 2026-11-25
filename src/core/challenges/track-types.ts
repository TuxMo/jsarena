export interface TrackMeta {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  readonly appearanceSeed: number;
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

class TracksRegistryInstance {
  private readonly all: Track[] = [];

  add(track: Track): void {
    this.all.push(track);
    this.all.sort((a, b) => a.order - b.order);
  }

  find(id: string): Track | undefined {
    return this.all.find((t) => t.id === id);
  }

  getLessonTrack(lessonId: string): Track | undefined {
    return this.all.find((t) => t.hasLesson(lessonId));
  }

  allTracks(): readonly Track[] {
    return this.all;
  }
}

export class TracksRegistry {
  private readonly instance: TracksRegistryInstance;
  static readonly INSTANCE = new TracksRegistry();

  private constructor() {
    this.instance = new TracksRegistryInstance();
    this.registerTracks();
  }

  private registerTracks(): void {
    for (const metadata of trackMetadata.tracks) {
      this.instance.add(this.trackFrom(metadata));
    }
  }

  private trackFrom(metadata: (typeof trackMetadata.tracks)[number]): Track {
    const lessons: TrackLessons = trackLessons.trackLessons;
    const difficulty = metadata.difficulty as TrackMeta["difficulty"];
    return new Track({ ...metadata, difficulty }, lessons[metadata.id] as readonly string[]);
  }

  find(id: string): Track | undefined {
    return this.instance.find(id);
  }

  getLessonTrack(lessonId: string): Track | undefined {
    return this.instance.getLessonTrack(lessonId);
  }

  allTracks(): readonly Track[] {
    return this.instance.allTracks();
  }
}

import trackLessons from "./track-lessons.json";
import trackMetadata from "./tracks.json";
