import { ProgressRecordShape } from "../../../core/responses/sync";
import type { ApiClient } from "../../api/client";
import { type ProgressRecord, SyncedProgress } from "../../api/endpoints/sync";
import { PagedRead } from "../paged-read";
import { SyncRefusal } from "../records/sync-refusal";
import type { LanguageSet } from "./language-set";
import { ProgressPayload } from "./progress-payload";
import { Remembered } from "./remembered";

export class RemoteProgress {
  readonly #client: ApiClient;
  readonly #now: () => number;

  constructor(client: ApiClient, now: () => number) {
    this.#client = client;
    this.#now = now;
  }

  async entries(): Promise<readonly Remembered[]> {
    const found = await new PagedRead((cursor) => this.#page(cursor)).all();
    return found.flatMap((record) => this.#remembered(record));
  }

  async put(key: string, languages: LanguageSet, after: number): Promise<Remembered | undefined> {
    const savedAt = Math.max(this.#now(), after + 1);
    const body = await new ProgressPayload().body(key, languages, savedAt);
    const outcome = await this.#client.call(SyncedProgress.API.put(key, body));
    return this.#remembered(outcome.required(new SyncRefusal()))[0];
  }

  async #page(cursor: string | undefined) {
    const outcome = await this.#client.call(SyncedProgress.API.entries(cursor));
    const page = outcome.required(new SyncRefusal());
    return { items: page.progress as readonly unknown[], next: page.nextCursor ?? undefined };
  }

  #remembered(record: unknown): readonly Remembered[] {
    const parsed = new ProgressRecordShape().parse(record);
    return parsed.isAccepted() ? this.#entryOf(parsed.value()) : [];
  }

  #entryOf(record: ProgressRecord): readonly Remembered[] {
    const languages = new ProgressPayload().languagesIn(record.payload);
    return languages === undefined ? [] : [new Remembered(record.key, languages, record.savedAt)];
  }
}
