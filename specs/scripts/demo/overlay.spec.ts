import type { Page } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CaptionTone, DemoOverlay } from "../../../scripts/demo/overlay.ts";

function fakePage(
  onEvaluate?: (
    fn: (args: readonly [string, string]) => void,
    args: readonly [string, string],
  ) => void,
) {
  let onLoad: (() => void) | undefined;
  const page = {
    addScriptTag: vi.fn().mockResolvedValue(undefined),
    addStyleTag: vi.fn().mockResolvedValue(undefined),
    evaluate: vi.fn((fn, args) => Promise.resolve(onEvaluate?.(fn, args))),
    on: vi.fn((event: string, listener: () => void) => {
      if (event === "load") {
        onLoad = listener;
      }
    }),
  };
  return { page: page as unknown as Page, spies: page, triggerLoad: () => onLoad?.() };
}

afterEach(() => {
  delete (globalThis as { __demoCaption?: unknown }).__demoCaption;
});

describe("DemoOverlay", () => {
  it("installs script and sign-in hiding style", async () => {
    const { page, spies } = fakePage();
    await new DemoOverlay(page).install();
    expect(spies.addScriptTag).toHaveBeenCalledTimes(1);
    expect(spies.addStyleTag).toHaveBeenCalledTimes(1);
  });

  it("re-installs on page load and swallows navigation errors", async () => {
    const { page, spies, triggerLoad } = fakePage();
    spies.addScriptTag.mockRejectedValueOnce(new Error("navigated"));
    new DemoOverlay(page).watch();
    triggerLoad();
    await Promise.resolve();
    expect(spies.on).toHaveBeenCalledWith("load", expect.any(Function));
  });

  it("updates caption through page evaluate with tone color", async () => {
    const capture = vi.fn();
    (globalThis as { __demoCaption?: unknown }).__demoCaption = capture;
    const { page } = fakePage((fn, args) => fn(args));
    await new DemoOverlay(page).caption("hello", CaptionTone.DONE);
    expect(capture).toHaveBeenCalledWith("hello", "#4a9e6e");
  });

  it("tolerates missing overlay hook during caption", async () => {
    const { page } = fakePage((fn, args) => fn(args));
    await new DemoOverlay(page).caption("hello");
    await new DemoOverlay(page).caption("running", CaptionTone.RUNNING);
    expect(CaptionTone.IDLE.hex()).toBe("#c8a84b");
  });
});
