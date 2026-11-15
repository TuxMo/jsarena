import { Deferred } from "@src/app/services/deferred";
import { describe, expect, it, vi } from "vitest";

describe("Deferred", () => {
  it("loads nothing until the value is first used", () => {
    const load = vi.fn().mockResolvedValue("loaded");
    new Deferred(load).whenLoaded(vi.fn());
    expect(load).not.toHaveBeenCalled();
  });
  it("loads once however often the value is used", async () => {
    const load = vi.fn().mockResolvedValue("loaded");
    const deferred = new Deferred(load);
    await deferred.use((value) => value);
    expect(await deferred.use((value) => `${value} again`)).toBe("loaded again");
    expect(load).toHaveBeenCalledTimes(1);
  });
  it("passes the value to work that waits on an earlier load", async () => {
    const deferred = new Deferred(() => Promise.resolve(7));
    void deferred.use((value) => value);
    expect(await deferred.whenLoaded((value) => value * 2)).toBe(14);
  });
  it("answers undefined for work asked before any load", async () => {
    const deferred = new Deferred(() => Promise.resolve(7));
    expect(await deferred.whenLoaded((value) => value * 2)).toBeUndefined();
  });
  it("loads again after a load failed", async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error("chunk")).mockResolvedValue("loaded");
    const deferred = new Deferred(load);
    await expect(deferred.use((value) => value)).rejects.toThrow("chunk");
    expect(await deferred.use((value) => value)).toBe("loaded");
  });
  it("answers undefined without raising when the load failed", async () => {
    const deferred = new Deferred(() => Promise.reject(new Error("chunk")));
    await expect(deferred.use((value) => value)).rejects.toThrow("chunk");
    expect(await deferred.whenLoaded((value) => value)).toBeUndefined();
  });
  it("answers undefined to work waiting on a load that fails", async () => {
    const deferred = new Deferred(() => Promise.reject(new Error("chunk")));
    const first = deferred.use((value) => value).catch(() => "failed");
    const waiting = deferred.whenLoaded((value) => value);
    expect([await first, await waiting]).toEqual(["failed", undefined]);
  });
});
