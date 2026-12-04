import { afterEach, describe, expect, it, vi } from "vitest";
import { DemoPace } from "../../../scripts/demo/pace.ts";

afterEach(() => {
  vi.useRealTimers();
});

describe("DemoPace", () => {
  it("waits for beat, pause, read, and breathe intervals", async () => {
    const waits: number[] = [];
    const pace = new DemoPace(async (ms) => {
      waits.push(ms);
    });
    await pace.beat();
    await pace.pause();
    await pace.read();
    await pace.breathe();
    expect(waits).toEqual([800, 1800, 3000, 5000]);
  });

  it("uses real timers in realtime mode", async () => {
    vi.useFakeTimers();
    const pending = DemoPace.realtime().beat();
    await vi.advanceTimersByTimeAsync(800);
    await expect(pending).resolves.toBeUndefined();
  });
});
