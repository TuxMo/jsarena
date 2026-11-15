import { DeferredRuntimes } from "@src/app/services/deferred-runtimes";
import type { LanguageRuntimes } from "@src/core/sandbox/strategy";
import { describe, expect, it, vi } from "vitest";

const WAIT = { kind: "action", action: { type: "wait" } } as const;
const REQUEST = {
  strategy: { language: "javascript", source: "" },
  view: {},
} as unknown as Parameters<LanguageRuntimes["decide"]>[0];
function loaded(): LanguageRuntimes {
  return {
    languages: () => ["javascript"],
    supports: () => true,
    decide: vi.fn().mockResolvedValue({ decision: WAIT, logs: [] }),
    cancel: vi.fn(),
    dispose: vi.fn(),
  };
}
function deferred(real = loaded()) {
  const load = vi.fn().mockResolvedValue(real);
  return { real, load, runtimes: new DeferredRuntimes(["javascript"], load) };
}
describe("DeferredRuntimes", () => {
  it("names its languages without loading any runtime", () => {
    const { load, runtimes } = deferred();
    expect([
      runtimes.languages(),
      runtimes.supports("javascript"),
      runtimes.supports("lua"),
    ]).toEqual([["javascript"], true, false]);
    expect(load).not.toHaveBeenCalled();
  });
  it("loads the runtimes on the first decision and answers through them", async () => {
    const { load, runtimes } = deferred();
    const result = await runtimes.decide(REQUEST);
    expect(result.decision).toEqual(WAIT);
    expect(load).toHaveBeenCalledTimes(1);
  });
  it("leaves cancel and dispose without effect before anything ran", () => {
    const { load, runtimes } = deferred();
    runtimes.cancel();
    runtimes.dispose();
    expect(load).not.toHaveBeenCalled();
  });
  it("forwards cancel and dispose once loaded", async () => {
    const { real, runtimes } = deferred();
    await runtimes.decide(REQUEST);
    runtimes.cancel();
    runtimes.dispose();
    await Promise.resolve();
    expect([
      vi.mocked(real.cancel).mock.calls.length,
      vi.mocked(real.dispose).mock.calls.length,
    ]).toEqual([1, 1]);
  });
});
