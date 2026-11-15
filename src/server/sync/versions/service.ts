import type { AccountId } from "../../../core/identity/account-id";
import { AccessProblem, SyncProblem } from "../../../core/problems/code";
import { UploadStatus } from "../../../core/versions/upload-status";
import { type StrategyVersion, Version } from "../../../core/versions/version";
import { ApiError } from "../../problems/api-error";
import { OptimisticRetry } from "../optimistic-retry";
import type { UploadOutcome } from "../shapes";
import type { VersionRepository } from "./repository";

export class VersionService {
  private static readonly RETRY = new OptimisticRetry(SyncProblem.VERSION_CONFLICT);

  constructor(private readonly versions: VersionRepository) {}

  async get(owner: AccountId, id: string): Promise<StrategyVersion> {
    const version = await this.versions.find(owner, id);
    if (version === undefined) {
      throw ApiError.of(AccessProblem.NOT_FOUND);
    }
    return version;
  }

  upload(owner: AccountId, incoming: StrategyVersion): Promise<UploadOutcome> {
    return VersionService.RETRY.run(() => this.attempt(owner, incoming));
  }

  private async attempt(owner: AccountId, incoming: StrategyVersion) {
    const held = await this.versions.find(owner, incoming.id);
    const status = new Version(incoming).uploadStatus(held && new Version(held));
    if (status === UploadStatus.CONFLICT.name) {
      throw ApiError.of(SyncProblem.VERSION_CONFLICT);
    }
    return status === UploadStatus.UNCHANGED.name
      ? UploadStatus.UNCHANGED.name
      : this.create(owner, incoming);
  }

  private async create(owner: AccountId, incoming: StrategyVersion) {
    await this.versions.insert(owner, incoming);
    return UploadStatus.CREATED.name;
  }
}
