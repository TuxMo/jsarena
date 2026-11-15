import { DeferredSyncService } from "@src/app/sync/deferred/deferred-sync-service";
import type { SyncPort } from "@src/app/sync/deferred/sync-port";
import { describe, expect, it, vi } from "vitest";

function port(pending = false): SyncPort {
  return {
    start: vi.fn().mockResolvedValue(pending),
    stop: vi.fn(),
    acceptImport: vi.fn().mockResolvedValue(undefined),
    declineImport: vi.fn().mockResolvedValue(undefined),
    changed: vi.fn().mockResolvedValue(undefined),
  };
}
function deferred(real: SyncPort) {
  const load = vi.fn().mockResolvedValue(real);
  return { load, service: new DeferredSyncService(load) };
}
describe("DeferredSyncService", () => {
  it("loads nothing while nobody is signed in", async () => {
    const { load, service } = deferred(port());
    await service.changed("battle:one");
    service.stop();
    expect(load).not.toHaveBeenCalled();
  });
  it("loads once and returns the import answer on start", async () => {
    const { load, service } = deferred(port(true));
    expect(await service.start("acct-1")).toBe(true);
    await service.start("acct-1");
    expect(load).toHaveBeenCalledTimes(1);
  });
  it("forwards saved keys after start", async () => {
    const real = port();
    const { service } = deferred(real);
    await service.start("acct-1");
    await service.changed("battle:one");
    expect(real.changed).toHaveBeenCalledWith("battle:one");
  });
  it("forwards the import choice", async () => {
    const real = port();
    const { service } = deferred(real);
    await service.acceptImport();
    await service.declineImport();
    expect(
      [real.acceptImport, real.declineImport].map((fn) => vi.mocked(fn).mock.calls.length),
    ).toEqual([1, 1]);
  });
  it("forwards stop once loaded", async () => {
    const real = port();
    const { service } = deferred(real);
    await service.start("acct-1");
    service.stop();
    await Promise.resolve();
    expect(real.stop).toHaveBeenCalledTimes(1);
  });
  it("holds a key saved while start is unresolved until start has finished", async () => {
    const real = port();
    const answer = Promise.withResolvers<boolean>();
    vi.mocked(real.start).mockReturnValue(answer.promise);
    const { service } = deferred(real);
    const starting = service.start("acct-1");
    const saving = service.changed("battle:one");
    await new Promise((resolve) => setTimeout(resolve, 0));
    const early = vi.mocked(real.changed).mock.calls.length;
    answer.resolve(false);
    await Promise.all([starting, saving]);
    expect([early, vi.mocked(real.changed).mock.calls]).toEqual([0, [["battle:one"]]]);
  });
  it("still forwards keys after a start that failed", async () => {
    const real = port();
    vi.mocked(real.start).mockRejectedValue(new Error("offline"));
    const { service } = deferred(real);
    await expect(service.start("acct-1")).rejects.toThrow("offline");
    await service.changed("battle:one");
    expect(real.changed).toHaveBeenCalledWith("battle:one");
  });
  it("does not load or fail when its load fails and a key is saved", async () => {
    const load = vi.fn().mockRejectedValue(new Error("chunk"));
    const service = new DeferredSyncService(load);
    await expect(service.start("acct-1")).rejects.toThrow("chunk");
    await expect(service.changed("battle:one")).resolves.toBeUndefined();
  });
});
