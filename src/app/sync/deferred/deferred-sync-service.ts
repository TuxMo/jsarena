import { Deferred } from "../../services/deferred";
import type { SyncPort } from "./sync-port";
export class DeferredSyncService implements SyncPort {
  readonly #service: Deferred<SyncPort>;
  #started: Promise<unknown> = Promise.resolve();
  constructor(load: () => Promise<SyncPort>) {
    this.#service = new Deferred(load);
  }
  start(accountId: string): Promise<boolean> {
    const starting = this.#service.use((service) => service.start(accountId));
    this.#started = starting.catch(() => undefined);
    return starting;
  }
  acceptImport(): Promise<void> {
    return this.#service.use((service) => service.acceptImport());
  }
  declineImport(): Promise<void> {
    return this.#service.use((service) => service.declineImport());
  }
  changed(key: string): Promise<void> {
    return this.#started.then(() => this.#service.whenLoaded((service) => service.changed(key)));
  }
  stop(): void {
    void this.#service.whenLoaded((service) => service.stop());
  }
}
