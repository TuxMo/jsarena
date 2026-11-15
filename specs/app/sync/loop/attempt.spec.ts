import { ManualConnectivity } from "@specs/app/sync/timing/manual";
import { SyncAttempt } from "@src/app/sync/loop/attempt";
import { SyncReport } from "@src/app/sync/loop/report";
import { StatusFeed } from "@src/app/sync/status";
import { Chain } from "@src/core/storage/sync/chain";
import { describe, expect, it } from "vitest";

function fixture() {
  const feed = new StatusFeed();
  const connectivity = new ManualConnectivity();
  const calls: string[] = [];
  const attempt = new SyncAttempt(new SyncReport(feed, connectivity), new Chain());
  const reaction = {
    succeeded: () => void calls.push("succeeded"),
    failed: () => void calls.push("failed"),
  };
  const run = (task: () => Promise<void>) => attempt.run(task, reaction);
  return { feed, connectivity, calls, attempt, run };
}
describe("SyncAttempt", () => {
  it("shows synced and reports success after the task works", async () => {
    const { feed, calls, run } = fixture();
    await run(async () => undefined);
    expect([feed.current().name, calls]).toEqual(["synced", ["succeeded"]]);
  });
  it("shows failed and reports failure after the task fails online", async () => {
    const { feed, calls, run } = fixture();
    await run(() => Promise.reject(new Error("down")));
    expect([feed.current().name, calls]).toEqual(["failed", ["failed"]]);
  });
  it("shows offline and skips the task while offline", async () => {
    const { feed, connectivity, calls, run } = fixture();
    connectivity.online = false;
    await run(() => Promise.reject(new Error("never")));
    expect([feed.current().name, calls]).toEqual(["offline", []]);
  });
  it("shows offline rather than failed when the connection dropped during the task", async () => {
    const { feed, connectivity, calls, run } = fixture();
    await run(async () => {
      connectivity.online = false;
      throw new Error("down");
    });
    expect([feed.current().name, calls]).toEqual(["offline", []]);
  });
  it("runs tasks one after another", async () => {
    const { run } = fixture();
    const order: string[] = [];
    const slow = run(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      order.push("slow");
    });
    const quick = run(async () => void order.push("quick"));
    await Promise.all([slow, quick]);
    expect(order).toEqual(["slow", "quick"]);
  });
  it("shows offline when told the connection is lost", () => {
    const { feed, attempt } = fixture();
    attempt.offline();
    expect(feed.current().name).toBe("offline");
  });
});
