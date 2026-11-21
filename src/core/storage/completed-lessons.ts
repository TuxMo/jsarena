import { TracksRegistry } from "../challenges/track-types";
import { ProgressSchema } from "../versions/progress-entry";
import type { LocalStore } from "./local-store";
import { SchemaRecordShape } from "./shapes/schema-record";
import { Chain } from "./sync/chain";

type StoredTrackProgress = Record<string, readonly string[]>;

class CompletionTrack {
  private readonly registry = TracksRegistry.INSTANCE;

  of(key: string): string {
    const lessonId = key.split("@")[0] as string;
    const track = this.registry.getLessonTrack(lessonId);
    return track?.id ?? "js";
  }
}

class TrackCompletions {
  private readonly tracks: ReadonlyMap<string, ReadonlySet<string>>;
  private readonly completionTrack = new CompletionTrack();

  constructor(tracks: ReadonlyMap<string, ReadonlySet<string>>) {
    this.tracks = tracks;
  }

  all(): ReadonlySet<string> {
    const completed = new Set<string>();
    for (const keys of this.tracks.values()) {
      this.add(keys, completed);
    }
    return completed;
  }

  byTrack(): ReadonlyMap<string, ReadonlySet<string>> {
    return this.tracks;
  }

  with(keys: readonly string[]): TrackCompletions {
    const updated = new Map(this.tracks);
    for (const key of keys) {
      this.addKey(key, updated);
    }
    return new TrackCompletions(updated);
  }

  stored(): StoredTrackProgress {
    return Object.fromEntries([...this.tracks].map(([id, keys]) => [id, [...keys]]));
  }

  private add(keys: ReadonlySet<string>, completed: Set<string>): void {
    for (const key of keys) {
      completed.add(key);
    }
  }

  private addKey(key: string, tracks: Map<string, ReadonlySet<string>>): void {
    const trackId = this.completionTrack.of(key);
    tracks.set(trackId, new Set([...(tracks.get(trackId) ?? []), key]));
  }
}

class CompletedLessonRecord {
  private readonly store: LocalStore;
  private readonly shape = new SchemaRecordShape(ProgressSchema.CURRENT.version());

  constructor(store: LocalStore) {
    this.store = store;
  }

  async read(): Promise<TrackCompletions> {
    const record = await this.store.read("progress");
    const completed = this.shape.field(record, "completed");
    return new TrackCompletions(this.trackMap(completed));
  }

  write(completed: TrackCompletions): Promise<boolean> {
    const schemaVersion = ProgressSchema.CURRENT.version();
    return this.store.write("progress", { schemaVersion, completed: completed.stored() });
  }

  private trackMap(value: unknown): ReadonlyMap<string, ReadonlySet<string>> {
    if (!this.isTrackProgress(value)) {
      return new Map();
    }
    const entries = Object.entries(value).map(([id, keys]) => [id, this.keys(keys)] as const);
    return new Map(entries);
  }

  private keys(value: unknown): ReadonlySet<string> {
    const keys = Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
    return new Set(keys);
  }

  private isTrackProgress(value: unknown): value is StoredTrackProgress {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
}

export class CompletedLessons {
  private readonly record: CompletedLessonRecord;
  private readonly chain = new Chain();

  constructor(store: LocalStore) {
    this.record = new CompletedLessonRecord(store);
  }

  async read(): Promise<ReadonlySet<string>> {
    return (await this.record.read()).all();
  }

  async completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return (await this.record.read()).byTrack();
  }

  adopt(keys: readonly string[]): Promise<boolean> {
    return this.chain.run(async () => this.record.write((await this.record.read()).with(keys)));
  }
}
