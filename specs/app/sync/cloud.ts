import { DraftSchema } from "@src/core/storage/draft";
import { Draft } from "@src/core/versions/draft";
import { ProgressSchema } from "@src/core/versions/progress-entry";
import { Stamp } from "@src/core/versions/stamp";
import type { StrategyVersion } from "@src/core/versions/version";

type StoredDraft = {
  key: string;
  schemaVersion: number;
  versionIds: readonly string[];
  forkSource: null;
};

export type StoredProgress = {
  key: string;
  schemaVersion: number;
  payload: unknown;
  savedAt: number;
  contentHash: string;
};
const JSON_TYPE = { "content-type": "application/json" };
const VERSION_PATH = /^\/api\/versions\/([^/?]+)$/;
const DRAFT_PATH = /^\/api\/drafts\/([^/?]+)$/;
const PROGRESS_PATH = /^\/api\/progress\/([^/?]+)$/;

function reply(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_TYPE });
}

function refuse(status: number, code: string): Response {
  return reply(status, { error: { code } });
}

export class Cloud {
  readonly versions = new Map<string, StrategyVersion>();
  readonly drafts = new Map<string, StoredDraft>();
  readonly corruptVersionIds = new Set<string>();
  readonly corruptDrafts: unknown[] = [];
  readonly progress = new Map<string, StoredProgress>();
  readonly corruptProgress: unknown[] = [];
  readonly requests: string[] = [];
  pageSize = 50;
  failing = false;
  unreachable = false;

  readonly fetcher = async (path: string, init: RequestInit): Promise<Response> => {
    const method = init.method ?? "GET";
    this.requests.push(`${method} ${decodeURIComponent(path)}`);
    if (this.unreachable) {
      throw new TypeError("Failed to fetch");
    }
    return this.failing ? refuse(500, "db.failed") : this.#route(method, path, init);
  };

  seed(version: StrategyVersion): void {
    this.versions.set(version.id, version);
  }

  seedDraft(key: string, versionIds: readonly string[]): void {
    this.drafts.set(key, {
      key,
      schemaVersion: DraftSchema.CURRENT.version(),
      versionIds,
      forkSource: null,
    });
  }

  seedProgress(key: string, languages: readonly string[], savedAt: number): void {
    this.seedPayload(key, { languages }, savedAt);
  }
  seedPayload(key: string, payload: unknown, savedAt: number): void {
    const stored = { key, schemaVersion: ProgressSchema.CURRENT.version(), payload };
    this.progress.set(key, { ...stored, savedAt, contentHash: "b".repeat(64) });
  }
  count(prefix: string): number {
    return this.requests.filter((request) => request.startsWith(prefix)).length;
  }

  #route(method: string, path: string, init: RequestInit): Response {
    const body = typeof init.body === "string" ? JSON.parse(init.body) : undefined;
    const version = VERSION_PATH.exec(path)?.[1];
    const draft = DRAFT_PATH.exec(path)?.[1];
    if (path.startsWith("/api/sync/drafts")) {
      return this.#page(path);
    }
    if (path.startsWith("/api/sync/progress")) {
      return this.#progressPage(path);
    }
    const progress = PROGRESS_PATH.exec(path)?.[1];
    if (progress !== undefined) {
      return this.#keep(decodeURIComponent(progress), body);
    }
    if (version !== undefined) {
      return method === "GET" ? this.#read(version) : this.#store(version, body);
    }
    return draft === undefined ? refuse(404, "not-found") : this.#merge(draft, body);
  }

  #page(path: string): Response {
    const cursor = new URL(path, "https://spec.invalid").searchParams.get("cursor");
    const keys = [...this.drafts.keys()].sort();
    const start = cursor === null ? 0 : keys.indexOf(cursor) + 1;
    const slice = keys.slice(start, start + this.pageSize);
    const more = start + this.pageSize < keys.length;
    const drafts = [...slice.map((key) => this.drafts.get(key)), ...this.corruptDrafts];
    return reply(200, { drafts, nextCursor: more ? slice.at(-1) : null });
  }

  #progressPage(path: string): Response {
    const cursor = new URL(path, "https://spec.invalid").searchParams.get("cursor");
    const keys = [...this.progress.keys()].sort();
    const start = cursor === null ? 0 : keys.indexOf(cursor) + 1;
    const slice = keys.slice(start, start + this.pageSize);
    const more = start + this.pageSize < keys.length;
    const entries = [...slice.map((key) => this.progress.get(key)), ...this.corruptProgress];
    return reply(200, { progress: entries, nextCursor: more ? slice.at(-1) : null });
  }
  #keep(key: string, body: Omit<StoredProgress, "key">): Response {
    const incoming = { ...body, key };
    const stored = this.progress.get(key);
    const newer =
      stored === undefined ||
      new Stamp(incoming.savedAt, incoming.contentHash).compareTo(
        new Stamp(stored.savedAt, stored.contentHash),
      ) < 0;
    this.progress.set(key, newer ? incoming : stored);
    return reply(200, this.progress.get(key));
  }
  #read(id: string): Response {
    const stored = this.versions.get(decodeURIComponent(id));
    if (this.corruptVersionIds.has(decodeURIComponent(id))) {
      return reply(200, { id, unexpected: true });
    }
    return stored === undefined ? refuse(404, "not-found") : reply(200, stored);
  }

  #store(id: string, body: Omit<StrategyVersion, "id">): Response {
    const stored = this.versions.get(id);
    if (stored !== undefined && stored.contentHash !== body.contentHash) {
      return refuse(409, "version.conflict");
    }
    this.versions.set(id, stored ?? { id, ...body });
    return reply(200, { id, status: stored === undefined ? "created" : "unchanged" });
  }

  #merge(key: string, body: Omit<StoredDraft, "key">): Response {
    const incoming = { ...body, key: decodeURIComponent(key), forkSource: undefined };
    if (incoming.versionIds.some((id) => !this.versions.has(id))) {
      return refuse(409, "version.missing");
    }
    const stored = this.drafts.get(incoming.key) ?? { ...incoming, versionIds: [] };
    const union = new Draft({ ...stored, forkSource: undefined }).merge(
      new Draft(incoming),
      this.versions,
    );
    const merged: StoredDraft = { ...union.draft.state(), forkSource: null };
    this.drafts.set(merged.key, merged);
    return reply(200, merged);
  }
}
