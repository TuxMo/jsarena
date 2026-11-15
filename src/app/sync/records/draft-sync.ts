import type { DraftState } from "../../../core/versions/draft";
import { DraftKeyShape } from "../../../core/versions/draft-key";
import type { LocalRecords } from "./local-records";
import { Held } from "./merge/held";
import { Reconciliation } from "./merge/reconciliation";
import { VersionIds } from "./merge/version-ids";
import type { SyncRemote } from "./remote";
export class DraftSync {
  readonly #records: LocalRecords;
  readonly #remote: SyncRemote;
  constructor(records: LocalRecords, remote: SyncRemote) {
    this.#records = records;
    this.#remote = remote;
  }
  keys(): Promise<readonly string[]> {
    return this.#records.keys();
  }
  async push(keys: readonly string[]): Promise<void> {
    for (const key of keys.filter((key) => new DraftKeyShape().accepts(key))) {
      await this.#reconcile(key, undefined);
    }
  }
  async pull(): Promise<void> {
    for (const draft of await this.#remote.drafts()) {
      await this.#reconcile(draft.key, draft);
    }
  }
  async #reconcile(key: string, remoteDraft: DraftState | undefined): Promise<void> {
    const local = (await this.#records.read(key)) ?? Held.from(key, []);
    const remote = await this.#remote.held(key, remoteDraft, local);
    await this.#settle(key, new Reconciliation(local, remote));
  }
  async #settle(key: string, reconciliation: Reconciliation): Promise<void> {
    if (reconciliation.changesLocal()) {
      await this.#records.apply(key, reconciliation.mergedVersions());
    }
    if (reconciliation.uploads().length > 0) {
      await this.#publish(key, reconciliation);
    }
  }
  async #publish(key: string, reconciliation: Reconciliation): Promise<void> {
    for (const version of reconciliation.uploads()) {
      await this.#remote.upload(version);
    }
    await this.#confirm(key, reconciliation.merged());
  }
  async #confirm(key: string, merged: DraftState): Promise<void> {
    const stored = await this.#remote.saveDraft(merged);
    const storedIds = new VersionIds(stored.versionIds);
    if (!storedIds.sameAs(new VersionIds(merged.versionIds))) {
      await this.#reconcile(key, stored);
    }
  }
}
