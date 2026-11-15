import { type StatusFeed, SyncStatus } from "../status";
import type { Connectivity } from "../timing/ports";
export class SyncReport {
  readonly #feed: StatusFeed;
  readonly #connectivity: Connectivity;
  constructor(feed: StatusFeed, connectivity: Connectivity) {
    this.#feed = feed;
    this.#connectivity = connectivity;
  }
  online(): boolean {
    return this.#connectivity.isOnline();
  }
  offline(): void {
    this.#feed.set(SyncStatus.OFFLINE);
  }
  syncing(): void {
    this.#feed.set(SyncStatus.SYNCING);
  }
  synced(): void {
    this.#feed.set(SyncStatus.SYNCED);
  }
  failed(): void {
    this.#feed.set(SyncStatus.FAILED);
  }
}
