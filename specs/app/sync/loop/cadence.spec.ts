import { ManualConnectivity, ManualTimers, settle } from "@specs/app/sync/timing/manual";
import { SyncAttempt } from "@src/app/sync/loop/attempt";
import { SyncCadence } from "@src/app/sync/loop/cadence";
import { Delays } from "@src/app/sync/loop/delays";
import { SyncReport } from "@src/app/sync/loop/report";
import { SyncRuns } from "@src/app/sync/loop/runs";
import { StatusFeed } from "@src/app/sync/status";
import { Chain } from "@src/core/storage/sync/chain";
import { describe, expect, it } from "vitest";

function fixture() {
  const calls: string[] = [];
  const job = {
    failing: false,
    push: async () => job.run("push"),
    pull: async () => job.run("pull"),
    run: (name: string) => {
      calls.push(name);
      return job.failing ? Promise.reject(new Error("down")) : Promise.resolve();
    },
  };
  const timers = new ManualTimers();
  const feed = new StatusFeed();
  const attempt = new SyncAttempt(new SyncReport(feed, new ManualConnectivity()), new Chain());
  const cadence = new SyncCadence(new SyncRuns(job, attempt), Delays.over(timers));
  return { calls, job, timers, feed, cadence };
}
describe("SyncCadence", () => {
  it("pushes one second after a change", async () => {
    const { calls, timers, cadence } = fixture();
    cadence.changed();
    await timers.advance(1000);
    expect(calls).toEqual(["push"]);
  });
  it("cycles on a tick", async () => {
    const { calls, cadence } = fixture();
    cadence.tick();
    await settle();
    expect(calls).toEqual(["pull", "push"]);
  });
  it("retries a failed cycle after the backoff", async () => {
    const { calls, job, timers, cadence } = fixture();
    job.failing = true;
    await cadence.cycle();
    job.failing = false;
    await timers.advance(1000);
    expect(calls).toEqual(["pull", "pull", "push"]);
  });
  it("cycles again one second after the connection returns", async () => {
    const { calls, timers, cadence } = fixture();
    cadence.connectionChanged(true);
    await timers.advance(1000);
    expect(calls).toEqual(["pull", "push"]);
  });
  it("shows offline when the connection drops", () => {
    const { feed, cadence } = fixture();
    cadence.connectionChanged(false);
    expect(feed.current().name).toBe("offline");
  });
  it("cancels a waiting push", async () => {
    const { calls, timers, cadence } = fixture();
    cadence.changed();
    cadence.cancel();
    await timers.advance(1000);
    expect(calls).toEqual([]);
  });
});
