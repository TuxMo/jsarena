import { FormOpening, FormSlot, FormValues } from "@src/features/gallery/publish/form";
import { Published } from "@src/features/gallery/publish/result";
import { describe, expect, it, vi } from "vitest";

const SHOWN = { idle: () => "idle", working: () => "working", done: () => "done" };
function applied(values: FormValues, act: (slot: FormSlot) => void): FormValues {
  let next = values;
  act(new FormSlot(values, (update) => (next = update(next))));
  return next;
}
describe("FormValues", () => {
  it("starts with no name and nothing published", () => {
    expect([FormValues.EMPTY.name(), FormValues.EMPTY.state().show(SHOWN)]).toEqual(["", "idle"]);
  });
});
describe("FormOpening", () => {
  it("starts with a generated visible name", () => {
    expect(new FormOpening(() => 0x1234_abcd).values().name()).toBe("Patient Phantom ABCD");
  });
});
describe("FormSlot", () => {
  it("keeps the typed name while publishing is under way", () => {
    const next = applied(FormValues.EMPTY, (slot) => {
      slot.type("Gloom");
      slot.begin();
    });
    expect([next.name(), next.state().show(SHOWN)]).toEqual(["Gloom", "working"]);
  });
  it("keeps the typed description with the name", () => {
    const next = applied(FormValues.named("Gloom"), (slot) =>
      slot.describe("Waits beside the exit."),
    );
    expect([next.name(), next.description()]).toEqual(["Gloom", "Waits beside the exit."]);
  });
  it("records the finished result", () => {
    const next = applied(FormValues.EMPTY, (slot) => slot.finish(new Published("item-1")));
    expect(next.state().show(SHOWN)).toBe("done");
  });
  it("reads the values it was given", () => {
    const slot = new FormSlot(FormValues.EMPTY.typed("Fang"), vi.fn());
    expect([slot.name(), slot.state().show(SHOWN)]).toEqual(["Fang", "idle"]);
  });
});
