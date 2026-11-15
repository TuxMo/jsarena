import { SavedKeys } from "@src/app/sync/wiring/saved-keys";
import { describe, expect, it, vi } from "vitest";

function target() {
  return { changed: vi.fn(async () => undefined) };
}
describe("SavedKeys", () => {
  it("passes a saved key to the connected sync", () => {
    const sync = target();
    const keys = new SavedKeys(() => sync);
    keys.saved("battle:one");
    expect(sync.changed).toHaveBeenCalledExactlyOnceWith("battle:one");
  });
  it("keeps a key sync cannot carry on this device", () => {
    const sync = target();
    const keys = new SavedKeys(() => sync);
    keys.saved("battle:not valid");
    expect(sync.changed).not.toHaveBeenCalled();
  });
});
