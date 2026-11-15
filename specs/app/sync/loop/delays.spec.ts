import { ManualTimers } from "@specs/app/sync/timing/manual";
import { Delays } from "@src/app/sync/loop/delays";
import { describe, expect, it } from "vitest";

describe("Delays", () => {
  it("runs a change task one second after the change", async () => {
    const timers = new ManualTimers();
    const ran: string[] = [];
    Delays.over(timers).changed(() => ran.push("push"));
    await timers.advance(1000);
    expect(ran).toEqual(["push"]);
  });
  it("waits for the push already due instead of arming another", () => {
    const timers = new ManualTimers();
    const delays = Delays.over(timers);
    delays.changed(() => undefined);
    delays.changed(() => undefined);
    expect(timers.pendingDelays()).toEqual([1000]);
  });
  it("leaves changes to the backoff while a retry is waiting", () => {
    const timers = new ManualTimers();
    const delays = Delays.over(timers);
    delays.retryLater(() => undefined);
    delays.changed(() => undefined);
    expect(timers.pendingDelays()).toEqual([1000]);
  });
  it("arms a push again once the earlier one fired", () => {
    const timers = new ManualTimers();
    const delays = Delays.over(timers);
    delays.changed(() => undefined);
    delays.due();
    delays.changed(() => undefined);
    expect(timers.pendingDelays()).toEqual([1000, 1000]);
  });
  it("runs a task unless a retry is waiting", () => {
    const delays = Delays.over(new ManualTimers());
    const ran: string[] = [];
    delays.unlessRetrying(() => ran.push("first"));
    delays.retryLater(() => undefined);
    delays.unlessRetrying(() => ran.push("second"));
    expect(ran).toEqual(["first"]);
  });
  it("starts the backoff over after a reset", () => {
    const timers = new ManualTimers();
    const delays = Delays.over(timers);
    delays.retryLater(() => undefined);
    delays.reset();
    delays.retryLater(() => undefined);
    expect(timers.delays).toEqual([1000, 1000]);
  });
  it("cancels the push and the retry", async () => {
    const timers = new ManualTimers();
    const delays = Delays.over(timers);
    delays.soon(() => undefined);
    delays.retryLater(() => undefined);
    delays.cancel();
    expect(timers.pendingDelays()).toEqual([]);
  });
});
