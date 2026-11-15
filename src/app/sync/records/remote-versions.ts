import { AccessProblem, ShapeProblem, SyncProblem } from "../../../core/problems/code";
import type { StrategyVersion } from "../../../core/versions/version";
import type { ApiClient } from "../../api/client";
import { SyncedVersions } from "../../api/endpoints/sync";
import { ApiFailure, FailureCodes } from "../../api/failure";
import { SyncRefusal } from "./sync-refusal";

export class RemoteVersions {
  private static readonly UNREADABLE = FailureCodes.of(
    ApiFailure.RESPONSE_INVALID.code,
    AccessProblem.NOT_FOUND.name,
  );
  private static readonly REJECTED_FOR_GOOD = FailureCodes.of(
    SyncProblem.VERSION_CONFLICT.name,
    ShapeProblem.INVALID.name,
    ShapeProblem.TOO_LARGE.name,
  );

  constructor(private readonly client: ApiClient) {}

  async read(ids: readonly string[]): Promise<readonly StrategyVersion[]> {
    const found = await Promise.all(ids.map((id) => this.#version(id)));
    return found.filter((version) => version !== undefined);
  }

  async upload(version: StrategyVersion): Promise<void> {
    const { id, ...body } = version;
    const outcome = await this.client.call(SyncedVersions.API.put(id, body));
    outcome.optional(RemoteVersions.REJECTED_FOR_GOOD, new SyncRefusal());
  }

  async #version(id: string): Promise<StrategyVersion | undefined> {
    const outcome = await this.client.call(SyncedVersions.API.get(id));
    return outcome.optional(RemoteVersions.UNREADABLE, new SyncRefusal());
  }
}
