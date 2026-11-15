import { Chain } from "../../../core/storage/sync/chain";
import type { StatusFeed } from "../status";
import type { Connectivity, Timers } from "../timing/ports";
import { SyncAttempt } from "./attempt";
import { Background } from "./background";
import { SyncCadence } from "./cadence";
import { Delays } from "./delays";
import { SyncReport } from "./report";
import { type SyncJob, SyncRuns } from "./runs";
export type Wiring = {
  readonly job: SyncJob;
  readonly feed: StatusFeed;
  readonly connectivity: Connectivity;
  readonly timers: Timers;
};
export class SyncSchedule {
  readonly #cadence: SyncCadence;
  readonly #background: Background;
  constructor(cadence: SyncCadence, background: Background) {
    this.#cadence = cadence;
    this.#background = background;
  }
  static over(wiring: Wiring): SyncSchedule {
    const { job, feed, connectivity, timers } = wiring;
    const attempt = new SyncAttempt(new SyncReport(feed, connectivity), new Chain());
    const cadence = new SyncCadence(new SyncRuns(job, attempt), Delays.over(timers));
    return new SyncSchedule(cadence, Background.over(timers, connectivity));
  }
  start(): void {
    this.#background.begin(
      () => this.#cadence.tick(),
      (online) => this.#cadence.connectionChanged(online),
    );
    void this.#cadence.cycle();
  }
  changed(): void {
    this.#cadence.changed();
  }
  stop(): void {
    this.#cadence.cancel();
    this.#background.cancel();
  }
}
