import type { DecisionResult } from "@src/core/contracts/decision";
import { RunSlot } from "@src/core/sandbox/worker/run-slot";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const WAITED: DecisionResult = { decision: { kind: "action", action: { type: "wait" } }, logs: [] };

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("RunSlot", () => {
  it("opens a run with a fresh ID each time", () => {
    const slot = new RunSlot(100);
    const first = slot.open();
    slot.resolve(first.runId, WAITED);
    expect(slot.open().runId).not.toBe(first.runId);
  });

  it("holds one run at a time", () => {
    const slot = new RunSlot(100);
    slot.open();
    expect(() => slot.open()).toThrow("A decision is already running");
  });

  it("says whether a run is open and which one is current", () => {
    const slot = new RunSlot(100);
    const before = slot.busy();
    const { runId } = slot.open();
    expect([before, slot.busy(), slot.isCurrent(runId), slot.isCurrent("other")]).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });

  it("resolves the current run and frees the slot", async () => {
    const slot = new RunSlot(100);
    const { runId, result } = slot.open();
    slot.resolve(runId, WAITED);
    expect([await result, slot.busy()]).toEqual([WAITED, false]);
  });

  it("ignores a result for a run that is not current", () => {
    const slot = new RunSlot(100);
    slot.open();
    slot.resolve("stale", WAITED);
    expect(slot.busy()).toBe(true);
  });

  it("rejects the current run", async () => {
    const slot = new RunSlot(100);
    const { result } = slot.open();
    slot.reject(new Error("stopped"));
    await expect(result).rejects.toThrow("stopped");
  });

  it("does nothing when rejecting with no run open", () => {
    const slot = new RunSlot(100);
    slot.reject(new Error("stopped"));
    expect(slot.busy()).toBe(false);
  });

  it("reports the deadline when an armed run runs out of time", () => {
    const slot = new RunSlot(100);
    slot.open();
    const expired = vi.fn();
    slot.arm(expired);
    vi.advanceTimersByTime(100);
    expect(expired).toHaveBeenCalledWith(100);
  });

  it("disarms the deadline once the run is resolved", () => {
    const slot = new RunSlot(100);
    const { runId } = slot.open();
    const expired = vi.fn();
    slot.arm(expired);
    slot.resolve(runId, WAITED);
    vi.advanceTimersByTime(100);
    expect(expired).not.toHaveBeenCalled();
  });
});
