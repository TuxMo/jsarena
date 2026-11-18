import { TracksRegistry } from "../challenges/track-types";
import { ProgressSchema } from "../versions/progress-entry";
import type { LocalStore } from "./local-store";
import { SchemaRecordShape } from "./shapes/schema-record";
import { Chain } from "./sync/chain";

type TrackProgressMap = Record<string, readonly string[]>;

class TrackIdResolver {
  private readonly _defaultTrack = "js";

  resolve(trackIds: Set<string>): string {
    const first = trackIds.values().next();
    return first.done ? this._defaultTrack : (first.value as string);
  }
}

class CompletedLessonsData {
  readonly _store: LocalStore;
  readonly _chain: Chain;
  readonly _resolver: TrackIdResolver;
  static readonly KEY = "progress";
  static readonly SCHEMA_VERSION = ProgressSchema.CURRENT.version();

  constructor(store: LocalStore) {
    this._store = store;
    this._chain = new Chain();
    this._resolver = new TrackIdResolver();
  }

  async read(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    const shape = new SchemaRecordShape(CompletedLessonsData.SCHEMA_VERSION);
    const data = shape.field(await this._store.read(CompletedLessonsData.KEY), "completed");
    const trackMap = (data ?? {}) as TrackProgressMap;
    return this.buildTrackMap(trackMap);
  }

  private buildTrackMap(trackMap: TrackProgressMap): ReadonlyMap<string, ReadonlySet<string>> {
    const result = new Map<string, ReadonlySet<string>>();
    for (const track of TracksRegistry.INSTANCE.allTracks()) {
      const rawKeys = trackMap[track.id];
      const keys = Array.isArray(rawKeys) ? rawKeys : [];
      const filtered = keys.filter((key): key is string => typeof key === "string");
      result.set(track.id, new Set(filtered));
    }
    return result;
  }

  async completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this.read();
  }

  async adopt(keys: readonly string[]): Promise<boolean> {
    const trackIds = this.collectTrackIds(keys);
    const firstTrackId = this._resolver.resolve(trackIds);
    return this._chain.run(() => this._recordTrack(firstTrackId, keys));
  }

  async adoptForTrack(trackId: string, keys: readonly string[]): Promise<boolean> {
    return this._chain.run(() => this._recordTrack(trackId, keys));
  }

  private collectTrackIds(keys: readonly string[]): Set<string> {
    const trackIds = new Set<string>();
    for (const key of keys) {
      const lessonId = key.split("@")[0] as string;
      const track = TracksRegistry.INSTANCE.getLessonTrack(lessonId);
      if (track) {
        trackIds.add(track.id);
      }
    }
    return trackIds;
  }

  private async _recordTrack(trackId: string, keys: readonly string[]): Promise<boolean> {
    const current = await this.read();
    const trackCompleted = new Set([...(current.get(trackId) ?? []), ...keys]);
    const updated = new Map(current);
    updated.set(trackId, trackCompleted);
    const obj: Record<string, string[]> = {};
    for (const [tid, set] of updated) {
      obj[tid] = [...set];
    }
    return this._store.write(CompletedLessonsData.KEY, {
      schemaVersion: CompletedLessonsData.SCHEMA_VERSION,
      completed: obj,
    });
  }
}

class CompletedLessonsFacade {
  readonly _data: CompletedLessonsData;

  constructor(store: LocalStore) {
    this._data = new CompletedLessonsData(store);
  }

  async read(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this._data.read();
  }

  async completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this._data.completedByTrack();
  }

  async adopt(keys: readonly string[]): Promise<boolean> {
    return this._data.adopt(keys);
  }

  async adoptForTrack(trackId: string, keys: readonly string[]): Promise<boolean> {
    return this._data.adoptForTrack(trackId, keys);
  }
}

export class CompletedLessons {
  readonly _facade: CompletedLessonsFacade;

  constructor(store: LocalStore) {
    this._facade = new CompletedLessonsFacade(store);
  }

  async read(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this._facade.read();
  }

  async completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this._facade.completedByTrack();
  }

  async adopt(keys: readonly string[]): Promise<boolean> {
    return this._facade.adopt(keys);
  }

  async adoptForTrack(trackId: string, keys: readonly string[]): Promise<boolean> {
    return this._facade.adoptForTrack(trackId, keys);
  }
}
