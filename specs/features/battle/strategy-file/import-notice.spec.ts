import { NoticeSlot } from "@src/features/battle/strategy-file/import-notice";
import { describe, expect, it, vi } from "vitest";

describe("NoticeSlot", () => {
  it("shows the import notice in place of the duel status", () => {
    expect(new NoticeSlot("Imported Lantern.", vi.fn()).statusOr("Ready.")).toBe(
      "Imported Lantern.",
    );
  });
  it("shows the duel status when there is no notice", () => {
    expect(new NoticeSlot("", vi.fn()).statusOr("Ready.")).toBe("Ready.");
  });
  it("clears the notice when a run starts", () => {
    const change = vi.fn();
    const duel = { start: vi.fn() };
    new NoticeSlot("Imported Lantern.", change).startRun(duel);
    expect([change.mock.calls, duel.start.mock.calls.length]).toEqual([[[""]], 1]);
  });
});
