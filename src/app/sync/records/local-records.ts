import type { Draft } from "../../../core/storage/draft";
import type { StrategyVersion } from "../../../core/versions/version";
import type { LocalDrafts } from "./local-drafts";
import { Held } from "./merge/held";
import { DraftSnapshot } from "./versions/draft-snapshot";
import type { VersionLedger } from "./versions/version-ledger";
import { VersionedDraft } from "./versions/versioned-draft";

export class LocalRecords {
  readonly #drafts: LocalDrafts;
  readonly #ledger: VersionLedger;

  constructor(drafts: LocalDrafts, ledger: VersionLedger) {
    this.#drafts = drafts;
    this.#ledger = ledger;
  }

  keys(): Promise<readonly string[]> {
    return this.#drafts.keys();
  }

  async read(key: string): Promise<Held | undefined> {
    const draft = await this.#drafts.read(key);
    return draft === undefined ? undefined : this.#describe(key, draft);
  }

  async apply(key: string, versions: readonly StrategyVersion[]): Promise<void> {
    const rebuilt = new VersionedDraft(await this.#drafts.read(key), versions).draft();
    if (rebuilt !== undefined) {
      await this.#drafts.write(key, rebuilt);
      await this.#ledger.keep(key, versions);
    }
  }

  async #describe(key: string, draft: Draft): Promise<Held> {
    const versions = await new DraftSnapshot(draft, await this.#ledger.recall(key)).versions();
    await this.#ledger.keep(key, versions);
    return Held.from(key, versions);
  }
}
