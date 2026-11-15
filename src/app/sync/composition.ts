import type { LocalStore } from "../../core/storage/local-store";
import type { ProgressBook } from "../../core/storage/progress";
import { SyncQueue } from "../../core/storage/sync/queue";
import type { ApiClient } from "../api/client";
import { SyncEngine } from "./engine";
import { ImportOffer } from "./import/import-offer";
import { LocalImport } from "./import/local-import";
import { SyncSchedule } from "./loop/schedule";
import { LocalProgress } from "./progress/local-progress";
import { ProgressSync } from "./progress/progress-sync";
import { RemoteProgress } from "./progress/remote-progress";
import { RecordSet } from "./record-set";
import { DraftSync } from "./records/draft-sync";
import { LocalDrafts } from "./records/local-drafts";
import { LocalRecords } from "./records/local-records";
import { SyncRemote } from "./records/remote";
import { VersionLedger } from "./records/versions/version-ledger";
import { Anonymous } from "./session";
import type { StatusFeed } from "./status";
import { SyncService } from "./sync-service";
import { BrowserConnectivity, BrowserTimers } from "./timing/browser-ports";
import type { Connectivity, Timers } from "./timing/ports";

export type SyncOptions = {
  readonly store: LocalStore;
  readonly client: ApiClient;
  readonly progress: ProgressBook;
  readonly status: StatusFeed;
  readonly now?: () => number;
  readonly timers?: Timers;
  readonly connectivity?: Connectivity;
};

export class SyncComposition {
  constructor(private readonly options: SyncOptions) {}

  service(): SyncService {
    const records = this.#records(new SyncQueue(this.options.store));
    const engine = new SyncEngine(records, this.#schedule(records));
    const local = new LocalImport(ImportOffer.over(this.options.store), records);
    return new SyncService(local, new Anonymous(engine));
  }

  #records(queue: SyncQueue): RecordSet {
    const { store, client, progress, now = Date.now } = this.options;
    const records = new LocalRecords(new LocalDrafts(store), new VersionLedger(store));
    const lessons = new ProgressSync(new LocalProgress(progress), new RemoteProgress(client, now));
    return new RecordSet([new DraftSync(records, new SyncRemote(client)), lessons], queue);
  }

  #schedule(job: RecordSet): SyncSchedule {
    const {
      status,
      timers = new BrowserTimers(),
      connectivity = new BrowserConnectivity(),
    } = this.options;
    return SyncSchedule.over({ job, feed: status, timers, connectivity });
  }
}
