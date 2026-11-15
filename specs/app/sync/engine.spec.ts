import { SyncEngine } from "@src/app/sync/engine";
import { describe, expect, it } from "vitest";

function fixture() {
  const calls: string[] = [];
  const runner = { track: async (key: string) => void calls.push(`track ${key}`) };
  const schedule = {
    changed: () => void calls.push("changed"),
    start: () => void calls.push("start"),
    stop: () => void calls.push("stop"),
  };
  return { calls, engine: new SyncEngine(runner, schedule) };
}
describe("SyncEngine", () => {
  it("tracks a changed key and then nudges the schedule", async () => {
    const { calls, engine } = fixture();
    await engine.track("battle:one");
    expect(calls).toEqual(["track battle:one", "changed"]);
  });
  it("starts and stops the schedule", () => {
    const { calls, engine } = fixture();
    engine.begin();
    engine.end();
    expect(calls).toEqual(["start", "stop"]);
  });
});
