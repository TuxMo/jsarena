import { ManualConnectivity, ManualTimers, settle } from "@specs/app/sync/timing/manual";
import type { SyncJob } from "@src/app/sync/loop/runs";
import { SyncSchedule } from "@src/app/sync/loop/schedule";
import { StatusFeed } from "@src/app/sync/status";
import { describe, expect, it } from "vitest";

const SECOND = 1000;
const FIVE_SECONDS = 5 * SECOND;

class RecordingJob implements SyncJob {
  readonly calls: string[] = [];
  failing = false;
  beforeFail: () => void = () => undefined;

  async push(): Promise<void> {
    await this.#run("push");
  }

  async pull(): Promise<void> {
    await this.#run("pull");
  }

  async #run(name: string): Promise<void> {
    this.calls.push(name);
    if (this.failing) {
      this.beforeFail();
      throw new Error("unreachable");
    }
  }
}

function fixture() {
  const job = new RecordingJob();
  const feed = new StatusFeed();
  const timers = new ManualTimers();
  const connectivity = new ManualConnectivity();
  const loop = SyncSchedule.over({ job, feed, timers, connectivity });
  const statuses: string[] = [];
  feed.subscribe((status) => statuses.push(status.name));
  return { job, feed, timers, connectivity, loop, statuses };
}

describe("SyncSchedule at sign-in", () => {
  it("pulls first and then pushes what was queued", async () => {
    const { job, loop } = fixture();
    loop.start();
    await settle();
    expect(job.calls).toEqual(["pull", "push"]);
  });

  it("shows syncing and then synced", async () => {
    const { loop, statuses } = fixture();
    loop.start();
    await settle();
    expect(statuses).toEqual(["syncing", "synced"]);
  });

  it("syncs again every 60 seconds", async () => {
    const { job, loop, timers } = fixture();
    loop.start();
    await settle();
    await timers.advance(60 * SECOND);
    await timers.advance(60 * SECOND);
    expect(job.calls).toEqual(["pull", "push", "pull", "push", "pull", "push"]);
  });

  it("stops syncing after it is stopped", async () => {
    const { job, loop, timers, connectivity } = fixture();
    loop.start();
    await settle();
    loop.stop();
    await timers.advance(300 * SECOND);
    expect([job.calls.length, connectivity.watchers()]).toEqual([2, 0]);
  });
});

describe("SyncSchedule after a local change", () => {
  it("pushes within five seconds", async () => {
    const { job, loop, timers } = fixture();
    loop.changed();
    expect(timers.pendingDelays().every((delay) => delay <= FIVE_SECONDS)).toBe(true);
    await timers.advance(FIVE_SECONDS);
    expect(job.calls).toEqual(["push"]);
  });

  it("sends a burst of changes in one push", async () => {
    const { job, loop, timers } = fixture();
    loop.changed();
    loop.changed();
    loop.changed();
    await timers.advance(FIVE_SECONDS);
    expect(job.calls).toEqual(["push"]);
  });

  it("pushes again for a change made after the first push", async () => {
    const { job, loop, timers } = fixture();
    loop.changed();
    await timers.advance(FIVE_SECONDS);
    loop.changed();
    await timers.advance(FIVE_SECONDS);
    expect(job.calls).toEqual(["push", "push"]);
  });
});

describe("SyncSchedule failures", () => {
  it("shows failed as soon as a request fails", async () => {
    const { job, loop, statuses } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    expect(statuses).toEqual(["syncing", "failed"]);
  });

  it("retries after 1, 2, 4 seconds and so on", async () => {
    const { job, loop, timers } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    await timers.advance(20 * SECOND);
    expect(timers.delays.slice(0, 4)).toEqual([SECOND, 2 * SECOND, 4 * SECOND, 8 * SECOND]);
  });

  it("never waits more than five minutes between retries", async () => {
    const { job, loop, timers } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    await timers.advance(1500 * SECOND);
    expect([Math.max(...timers.delays), timers.delays.at(-1)]).toEqual([
      300 * SECOND,
      300 * SECOND,
    ]);
  });

  it("leaves the retrying to the backoff instead of the 60 second timer", async () => {
    const { job, loop, timers } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    await timers.advance(60 * SECOND);
    expect(job.calls.length).toBe(6);
  });

  it("shows synced again once a retry succeeds", async () => {
    const { job, feed, loop, timers } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    job.failing = false;
    await timers.advance(SECOND);
    expect(feed.current().name).toBe("synced");
  });

  it("starts the backoff over after a success", async () => {
    const { job, loop, timers } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    await timers.advance(SECOND);
    job.failing = false;
    await timers.advance(2 * SECOND);
    job.failing = true;
    loop.changed();
    await timers.advance(SECOND);
    expect(timers.pendingDelays()).toContain(SECOND);
  });

  it("leaves the retry to the backoff instead of pushing on every change", async () => {
    const { job, loop, timers } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    job.calls.length = 0;
    loop.changed();
    await timers.advance(SECOND / 2);
    expect(job.calls).toEqual([]);
  });
});

describe("SyncSchedule while offline", () => {
  it("sends nothing and shows offline", async () => {
    const { job, feed, loop, connectivity, timers } = fixture();
    connectivity.online = false;
    loop.start();
    loop.changed();
    await timers.advance(FIVE_SECONDS);
    expect([job.calls, feed.current().name]).toEqual([[], "offline"]);
  });

  it("sends everything queued within five seconds of reconnecting", async () => {
    const { job, feed, loop, connectivity, timers } = fixture();
    connectivity.online = false;
    loop.start();
    loop.changed();
    await settle();
    connectivity.set(true);
    await timers.advance(FIVE_SECONDS);
    expect([job.calls, feed.current().name]).toEqual([["pull", "push"], "synced"]);
  });

  it("shows offline when the connection drops", async () => {
    const { feed, loop, connectivity } = fixture();
    loop.start();
    await settle();
    connectivity.set(false);
    expect(feed.current().name).toBe("offline");
  });

  it("shows offline rather than failed when a request fails because the connection dropped", async () => {
    const { job, feed, loop, connectivity } = fixture();
    job.failing = true;
    job.beforeFail = () => {
      connectivity.online = false;
    };
    loop.start();
    await settle();
    expect(feed.current().name).toBe("offline");
  });

  it("does not retry on a timer while offline", async () => {
    const { job, loop, connectivity, timers } = fixture();
    job.failing = true;
    loop.start();
    await settle();
    connectivity.set(false);
    job.calls.length = 0;
    await timers.advance(10 * SECOND);
    expect(job.calls).toEqual([]);
  });
});
