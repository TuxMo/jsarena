import { ManualTimers } from "@specs/app/sync/timing/manual";
import { Trigger } from "@src/app/sync/loop/trigger";
import { describe, expect, it } from "vitest";

function trigger(timers: ManualTimers) {
  return new Trigger((task: () => void) => timers.after(1000, task));
}
describe("Trigger", () => {
  it("runs the task when its time comes", async () => {
    const timers = new ManualTimers();
    const ran: string[] = [];
    trigger(timers).arm(() => ran.push("due"));
    await timers.advance(1000);
    expect(ran).toEqual(["due"]);
  });
  it("is armed until it is disarmed", () => {
    const armed = trigger(new ManualTimers());
    armed.arm(() => undefined);
    const before = armed.isArmed();
    armed.disarm();
    expect([before, armed.isArmed()]).toEqual([true, false]);
  });
  it("replaces an earlier task when armed again", async () => {
    const timers = new ManualTimers();
    const ran: string[] = [];
    const armed = trigger(timers);
    armed.arm(() => ran.push("first"));
    armed.arm(() => ran.push("second"));
    await timers.advance(1000);
    expect(ran).toEqual(["second"]);
  });
  it("never runs the task once cancelled", async () => {
    const timers = new ManualTimers();
    const ran: string[] = [];
    const armed = trigger(timers);
    armed.arm(() => ran.push("due"));
    armed.cancel();
    await timers.advance(1000);
    expect([ran, armed.isArmed()]).toEqual([[], false]);
  });
});
