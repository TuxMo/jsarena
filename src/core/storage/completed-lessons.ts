import { TracksRegistry } from "../challenges/track-types";
import { ProgressSchema } from "../versions/progress-entry";
import type { LocalStore } from "./local-store";
import { SchemaRecordShape } from "./shapes/schema-record";
import { Chain } from "./sync/chain";

type TrackProgressMap = Record<string, readonly string[]>;

export class TrackIdResolver {
  resolve(trackIds: Set<string>): string {
    const iterator = trackIds.values();
    const result = iterator.next();
    if (result.done) {
      return "js";
    }
    return result.value as string;
  }
}

export class CompletedLessons {
  private static readonly KEY = "progress";
  readonly #store: LocalStore;
  readonly #chain = new Chain();

  constructor(store: LocalStore) {
    this.#store = store;
  }

  async read(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    const shape = new SchemaRecordShape(ProgressSchema.CURRENT.version());
    const data = shape.field(await this.#store.read(CompletedLessons.KEY), "completed");
    const trackMap = (data ?? {}) as TrackProgressMap;
    const result = new Map<string, ReadonlySet<string>>();
    for (const track of TracksRegistry.INSTANCE.allTracks()) {
      const rawKeys = trackMap[track.meta.id];
      const keys = Array.isArray(rawKeys) ? rawKeys : [];
      result.set(
        track.meta.id,
        new Set(keys.filter((key): key is string => typeof key === "string")),
      );
    }
    return result;
  }

  async completedByTrack(): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
    return this.read();
  }

  async adopt(keys: readonly string[]): Promise<boolean> {
    const trackIds = new Set<string>();
    for (const key of keys) {
      const lessonId = key.split("@")[0] as string;
      const track = TracksRegistry.INSTANCE.getLessonTrack(lessonId);
      if (track) {
        trackIds.add(track.meta.id);
      }
    }
    const firstTrackId = new TrackIdResolver().resolve(trackIds);

    return this.#chain.run(() => this.#recordTrack(firstTrackId, keys));
  }

  async adoptForTrack(trackId: string, keys: readonly string[]): Promise<boolean> {
    return this.#chain.run(() => this.#recordTrack(trackId, keys));
  }

  async #recordTrack(trackId: string, keys: readonly string[]): Promise<boolean> {
    const current = await this.read();
    const trackCompleted = new Set([...(current.get(trackId) ?? []), ...keys]);
    const updated = new Map(current);
    updated.set(trackId, trackCompleted);
    const obj: Record<string, string[]> = {};
    for (const [tid, set] of updated) {
      obj[tid] = [...set];
    }
    return this.#store.write(CompletedLessons.KEY, {
      schemaVersion: ProgressSchema.CURRENT.version(),
      completed: obj,
    });
  }
}
