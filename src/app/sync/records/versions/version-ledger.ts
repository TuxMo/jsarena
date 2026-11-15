import { VersionRecordShape } from "../../../../core/responses/sync";
import type { LocalStore } from "../../../../core/storage/local-store";
import type { StrategyVersion } from "../../../../core/versions/version";

export class VersionLedger {
  private static readonly PREFIX = "sync:versions:";
  readonly #store: LocalStore;

  constructor(store: LocalStore) {
    this.#store = store;
  }

  async recall(draftKey: string): Promise<readonly StrategyVersion[]> {
    const raw = await this.#store.read(VersionLedger.PREFIX + draftKey);
    return Array.isArray(raw) ? raw.flatMap((entry) => this.#readable(entry)) : [];
  }

  keep(draftKey: string, versions: readonly StrategyVersion[]): Promise<boolean> {
    return this.#store.write(VersionLedger.PREFIX + draftKey, versions);
  }

  #readable(entry: unknown): readonly StrategyVersion[] {
    const parsed = new VersionRecordShape().parse(entry);
    return parsed.isAccepted() ? [parsed.value()] : [];
  }
}
