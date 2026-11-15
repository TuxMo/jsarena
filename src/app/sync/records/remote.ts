import { DraftSchema } from "../../../core/storage/draft";
import type { DraftState } from "../../../core/versions/draft";
import type { StrategyVersion } from "../../../core/versions/version";
import type { ApiClient } from "../../api/client";
import { SyncedDrafts } from "../../api/endpoints/sync";
import { DraftListing } from "./draft-listing";
import { Held } from "./merge/held";
import { RecordedDraft } from "./recorded-draft";
import { RemoteVersions } from "./remote-versions";
import { SyncRefusal } from "./sync-refusal";

export class SyncRemote {
  readonly #client: ApiClient;

  constructor(client: ApiClient) {
    this.#client = client;
  }

  drafts(): Promise<readonly DraftState[]> {
    return new DraftListing(this.#client).drafts();
  }

  async held(key: string, draft: DraftState | undefined, local: Held): Promise<Held> {
    const wanted = draft?.versionIds ?? [];
    const missing = wanted.filter((id) => !local.has(id));
    const held = Held.from(key, await this.versions(missing));
    return draft === undefined ? held : held.withDraft(draft);
  }

  versions(ids: readonly string[]): Promise<readonly StrategyVersion[]> {
    return new RemoteVersions(this.#client).read(ids);
  }

  upload(version: StrategyVersion): Promise<void> {
    return new RemoteVersions(this.#client).upload(version);
  }

  async saveDraft(draft: DraftState): Promise<DraftState> {
    const { key, versionIds } = draft;
    const schemaVersion = DraftSchema.CURRENT.version();
    const body = { schemaVersion, versionIds, forkSource: null } as const;
    const outcome = await this.#client.call(SyncedDrafts.API.put(key, body));
    return new RecordedDraft(outcome.required(new SyncRefusal())).state();
  }
}
