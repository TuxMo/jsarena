import { BrowserConnectivity, BrowserTimers } from "@src/app/sync/timing/browser-ports";
import { describe, expect, it, vi } from "vitest";

const timers = new BrowserTimers();
const connectivity = new BrowserConnectivity();

describe("BrowserTimers", () => {
  it("runs a task after the delay", async () => {
    const task = vi.fn();
    timers.after(5, task);
    await vi.waitFor(() => expect(task).toHaveBeenCalledOnce());
  });

  it("does not run a cancelled task", async () => {
    const task = vi.fn();
    timers.after(5, task)();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(task).not.toHaveBeenCalled();
  });

  it("repeats a task until it is cancelled", async () => {
    const task = vi.fn();
    const cancel = timers.every(5, task);
    await vi.waitFor(() => expect(task.mock.calls.length).toBeGreaterThan(1));
    cancel();
    const seen = task.mock.calls.length;
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(task.mock.calls.length).toBe(seen);
  });
});

describe("BrowserConnectivity", () => {
  it("reports what the browser reports", () => {
    expect(connectivity.isOnline()).toBe(navigator.onLine);
  });

  it("tells a watcher when the browser goes offline and back online", () => {
    const seen: boolean[] = [];
    const stop = connectivity.watch((online) => seen.push(online));
    window.dispatchEvent(new Event("offline"));
    window.dispatchEvent(new Event("online"));
    stop();
    expect(seen).toEqual([false, true]);
  });

  it("stops telling a watcher that stopped watching", () => {
    const seen: boolean[] = [];
    connectivity.watch((online) => seen.push(online))();
    window.dispatchEvent(new Event("offline"));
    expect(seen).toEqual([]);
  });
});
