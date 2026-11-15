import { ManualTimers } from "@specs/app/sync/timing/manual";
import { Retrier } from "@src/app/sync/timing/retrier";
import { describe, expect, it } from "vitest";

describe("Retrier", () => {
  it("waits one second and then doubles the wait after each failure", async () => {
    const timers = new ManualTimers();
    const retrier = new Retrier(timers);
    retrier.retry(() => retrier.retry(() => undefined));
    await timers.advance(1000);
    expect(timers.delays).toEqual([1000, 2000]);
  });

  it("is waiting from the failure until the retry fires", async () => {
    const timers = new ManualTimers();
    const retrier = new Retrier(timers);
    retrier.retry(() => undefined);
    const waiting = retrier.isWaiting();
    await timers.advance(1000);
    expect([waiting, retrier.isWaiting()]).toEqual([true, false]);
  });

  it("runs the task when the wait is over", async () => {
    const timers = new ManualTimers();
    const ran: string[] = [];
    new Retrier(timers).retry(() => ran.push("retry"));
    await timers.advance(1000);
    expect(ran).toEqual(["retry"]);
  });

  it("drops a pending retry and starts the waits over when reset", async () => {
    const timers = new ManualTimers();
    const retrier = new Retrier(timers);
    const ran: string[] = [];
    retrier.retry(() => ran.push("dropped"));
    retrier.reset();
    retrier.retry(() => ran.push("kept"));
    await timers.advance(1000);
    expect([ran, timers.delays]).toEqual([["kept"], [1000, 1000]]);
  });
});
