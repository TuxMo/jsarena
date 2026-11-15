import { StatusFeed, SyncStatus } from "@src/app/sync/status";
import { describe, expect, it } from "vitest";

describe("StatusFeed", () => {
  it("starts as synced", () => {
    expect(new StatusFeed().current()).toBe(SyncStatus.SYNCED);
  });
  it("tells subscribers about each change", () => {
    const feed = new StatusFeed();
    const seen: string[] = [];
    feed.subscribe((status) => seen.push(status.name));
    feed.set(SyncStatus.SYNCING);
    feed.set(SyncStatus.FAILED);
    expect(seen).toEqual(["syncing", "failed"]);
  });
  it("stays quiet when the status does not change", () => {
    const feed = new StatusFeed();
    const seen: string[] = [];
    feed.subscribe((status) => seen.push(status.name));
    feed.set(SyncStatus.SYNCED);
    expect(seen).toEqual([]);
  });
  it("stops telling a subscriber that unsubscribed", () => {
    const feed = new StatusFeed();
    const seen: string[] = [];
    const unsubscribe = feed.subscribe((status) => seen.push(status.name));
    unsubscribe();
    feed.set(SyncStatus.OFFLINE);
    expect(seen).toEqual([]);
  });
});
describe("SyncStatus", () => {
  it("labels every status in words", () => {
    const statuses = [SyncStatus.SYNCED, SyncStatus.SYNCING, SyncStatus.FAILED, SyncStatus.OFFLINE];
    expect(statuses.map((status) => status.text())).toEqual([
      "Synced",
      "Syncing",
      "Sync failed",
      "Offline",
    ]);
  });
});
