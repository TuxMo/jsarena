import type { AccountId } from "../../../core/identity/account-id";
import { SyncProblem } from "../../../core/problems/code";
import type { DraftState } from "../../../core/versions/draft";
import type { VersionIndex } from "../../../core/versions/draft-versions";
import { ApiError } from "../../problems/api-error";
import { OptimisticRetry } from "../optimistic-retry";
import type { VersionRepository } from "../versions/repository";
import type { DraftRepository } from "./repository";
import { StoredDraft } from "./stored";
import type { DraftPage } from "./transfer";

export class DraftService {
  private static readonly RETRY = new OptimisticRetry(SyncProblem.DRAFT_CONFLICT);

  constructor(
    private readonly drafts: DraftRepository,
    private readonly versions: VersionRepository,
  ) {}

  page(owner: AccountId, cursor: string | undefined): Promise<DraftPage> {
    return this.drafts.page(owner, cursor);
  }

  put(owner: AccountId, incoming: DraftState): Promise<DraftState> {
    return DraftService.RETRY.run(() => this.attempt(owner, incoming));
  }

  private async attempt(owner: AccountId, incoming: DraftState) {
    const stored = (await this.drafts.find(owner, incoming.key)) ?? StoredDraft.empty(incoming);
    const index = await this.index(owner, stored.versionIdsWith(incoming), incoming);
    const edit = stored.edit(incoming, index);
    await this.drafts.commit(owner, edit);
    return edit.merged;
  }

  private async index(
    owner: AccountId,
    ids: readonly string[],
    incoming: DraftState,
  ): Promise<VersionIndex> {
    const versions = await this.versions.findMany(owner, ids);
    const found = new Map(versions.map((version) => [version.id, version]));
    this.assertHeld(found, incoming);
    return found;
  }
  private assertHeld(found: VersionIndex, incoming: DraftState): void {
    const { versionIds } = incoming;
    if (versionIds.some((id) => !found.has(id))) {
      throw ApiError.of(SyncProblem.VERSION_MISSING);
    }
  }
}
