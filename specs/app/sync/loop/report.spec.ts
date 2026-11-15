import { ManualConnectivity } from "@specs/app/sync/timing/manual";
import { SyncReport } from "@src/app/sync/loop/report";
import { StatusFeed } from "@src/app/sync/status";
import { describe, expect, it } from "vitest";

function fixture() {
  const feed = new StatusFeed();
  const connectivity = new ManualConnectivity();
  return { feed, connectivity, report: new SyncReport(feed, connectivity) };
}
describe("SyncReport", () => {
  it("shows each state it is told about", () => {
    const { feed, report } = fixture();
    const seen: string[] = [];
    report.syncing();
    seen.push(feed.current().name);
    report.failed();
    seen.push(feed.current().name);
    report.offline();
    seen.push(feed.current().name);
    report.synced();
    seen.push(feed.current().name);
    expect(seen).toEqual(["syncing", "failed", "offline", "synced"]);
  });
  it("follows the connection", () => {
    const { connectivity, report } = fixture();
    connectivity.online = false;
    expect(report.online()).toBe(false);
  });
});
