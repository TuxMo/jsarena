import { SystemSeedSource } from "@src/server/platform/seed-source";
import { describe, expect, it } from "vitest";

const UNSIGNED_32_BIT_LIMIT = 2 ** 32;
describe("SystemSeedSource", () => {
  it("issues an unsigned 32-bit integer", () => {
    const seed = new SystemSeedSource().newSeed();
    expect(Number.isInteger(seed)).toBe(true);
    expect(seed).toBeGreaterThanOrEqual(0);
    expect(seed).toBeLessThan(UNSIGNED_32_BIT_LIMIT);
  });
});
