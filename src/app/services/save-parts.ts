import { DraftBook } from "../../core/storage/draft-book";
import type { LocalStore } from "../../core/storage/local-store";
import { ProgressBook } from "../../core/storage/progress";
import type { ApiClient } from "../api/client";
import { DeferredSyncService } from "../sync/deferred/deferred-sync-service";
import type { SyncPort } from "../sync/deferred/sync-port";
import { StatusFeed } from "../sync/status";
import { SavedKeys } from "../sync/wiring/saved-keys";
import { SyncRelay } from "../sync/wiring/sync-relay";
import type { Services } from "./services";

export class SaveParts {
  constructor(
    private readonly store: LocalStore,
    private readonly client: ApiClient,
  ) {}
  assemble(now: () => number): Pick<Services, "drafts" | "progress" | "sync" | "syncStatus"> {
    const relay = new SyncRelay();
    const saved = new SavedKeys(() => relay).saved;
    const progress = new ProgressBook(this.store, saved);
    const drafts = new DraftBook(this.store, saved);
    return { ...this.#syncOver(progress, now, relay), progress, drafts };
  }
  #syncOver(progress: ProgressBook, now: () => number, relay: SyncRelay) {
    const syncStatus = new StatusFeed();
    const sync = new DeferredSyncService(() => this.#composed(progress, now, syncStatus));
    relay.connect(sync);
    return { sync, syncStatus };
  }
  #composed(progress: ProgressBook, now: () => number, status: StatusFeed): Promise<SyncPort> {
    const { store, client } = this;
    return import("../sync/composition").then(({ SyncComposition }) =>
      new SyncComposition({ store, client, progress, now, status }).service(),
    );
  }
}
