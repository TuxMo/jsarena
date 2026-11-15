import { DraftRecordShape } from "../../../core/responses/sync";
import type { DraftState } from "../../../core/versions/draft";
import type { ApiClient } from "../../api/client";
import { SyncedDrafts } from "../../api/endpoints/sync";
import { PagedRead } from "../paged-read";
import { RecordedDraft } from "./recorded-draft";
import { SyncRefusal } from "./sync-refusal";

export class DraftListing {
  constructor(private readonly client: ApiClient) {}

  async drafts(): Promise<readonly DraftState[]> {
    const entries = await new PagedRead((cursor) => this.#page(cursor)).all();
    return entries.flatMap((entry) => this.#readable(entry));
  }

  async #page(cursor: string | undefined) {
    const outcome = await this.client.call(SyncedDrafts.API.entries(cursor));
    const page = outcome.required(new SyncRefusal());
    return { items: page.drafts as readonly unknown[], next: page.nextCursor ?? undefined };
  }

  #readable(entry: unknown): readonly DraftState[] {
    const parsed = new DraftRecordShape().parse(entry);
    return parsed.isAccepted() ? [new RecordedDraft(parsed.value()).state()] : [];
  }
}
