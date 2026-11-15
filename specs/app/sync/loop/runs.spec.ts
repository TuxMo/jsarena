import { ManualConnectivity } from "@specs/app/sync/timing/manual";
import { SyncAttempt } from "@src/app/sync/loop/attempt";
import { SyncReport } from "@src/app/sync/loop/report";
import { SyncRuns } from "@src/app/sync/loop/runs";
import { StatusFeed } from "@src/app/sync/status";
import { Chain } from "@src/core/storage/sync/chain";
import { describe, expect, it } from "vitest";

function fixture() {
  const calls: string[] = [];
  const job = {
    push: async () => void calls.push("push"),
    pull: async () => void calls.push("pull"),
  };
  const feed = new StatusFeed();
  const attempt = new SyncAttempt(new SyncReport(feed, new ManualConnectivity()), new Chain());
  return { calls, feed, runs: new SyncRuns(job, attempt) };
}
const NOTHING = { succeeded: () => undefined, failed: () => undefined };
describe("SyncRuns", () => {
  it("pulls and then pushes in one cycle", async () => {
    const { calls, runs } = fixture();
    await runs.cycle(NOTHING);
    expect(calls).toEqual(["pull", "push"]);
  });
  it("only pushes when asked to push", async () => {
    const { calls, runs } = fixture();
    await runs.push(NOTHING);
    expect(calls).toEqual(["push"]);
  });
  it("shows offline when the connection is lost", () => {
    const { feed, runs } = fixture();
    runs.offline();
    expect(feed.current().name).toBe("offline");
  });
});
