import { chromium } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  process.exitCode = undefined;
  vi.resetModules();
  vi.restoreAllMocks();
});

describe("demo record entry", () => {
  it("sets exit code from DemoCli", async () => {
    vi.spyOn(chromium, "launch").mockRejectedValue(new Error("closed"));
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    await import("../../../scripts/demo/record.ts");
    expect(process.exitCode).toBe(1);
  });
});
