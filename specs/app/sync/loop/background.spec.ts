import { ManualConnectivity, ManualTimers } from "@specs/app/sync/timing/manual";
import { Background } from "@src/app/sync/loop/background";
import { describe, expect, it } from "vitest";

function fixture() {
  const timers = new ManualTimers();
  const connectivity = new ManualConnectivity();
  return { timers, connectivity, background: Background.over(timers, connectivity) };
}
describe("Background", () => {
  it("ticks every 60 seconds", async () => {
    const { timers, background } = fixture();
    const ticks: string[] = [];
    background.begin(
      () => ticks.push("tick"),
      () => undefined,
    );
    await timers.advance(120_000);
    expect(ticks).toEqual(["tick", "tick"]);
  });
  it("reports connection changes", () => {
    const { connectivity, background } = fixture();
    const seen: boolean[] = [];
    background.begin(
      () => undefined,
      (online) => seen.push(online),
    );
    connectivity.set(false);
    expect(seen).toEqual([false]);
  });
  it("stops ticking and watching once cancelled", async () => {
    const { timers, connectivity, background } = fixture();
    background.begin(
      () => undefined,
      () => undefined,
    );
    background.cancel();
    await timers.advance(120_000);
    expect([timers.pendingDelays(), connectivity.watchers()]).toEqual([[], 0]);
  });
});
