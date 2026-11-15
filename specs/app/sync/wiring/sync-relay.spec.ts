import { SyncRelay } from "@src/app/sync/wiring/sync-relay";
import { describe, expect, it, vi } from "vitest";

describe("SyncRelay", () => {
  it("passes a key to the target connected afterwards", async () => {
    const target = { changed: vi.fn(async () => undefined) };
    const relay = new SyncRelay();
    const saving = relay.changed("battle:one");
    relay.connect(target);
    await saving;
    expect(target.changed).toHaveBeenCalledExactlyOnceWith("battle:one");
  });
  it("passes a key straight to a target connected earlier", async () => {
    const target = { changed: vi.fn(async () => undefined) };
    const relay = new SyncRelay();
    relay.connect(target);
    await relay.changed("battle:two");
    expect(target.changed).toHaveBeenCalledExactlyOnceWith("battle:two");
  });
});
