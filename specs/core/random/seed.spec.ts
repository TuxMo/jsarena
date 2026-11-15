import { SeedShape } from "@src/core/random/seed";
import { describe, expect, it } from "vitest";

describe("SeedShape", () => {
  it.each([[0], [7], [4_294_967_295]])("accepts the unsigned 32-bit seed %j", (seed) => {
    expect(new SeedShape().parse(seed).value()).toBe(seed);
  });

  it.each([[-1], [2 ** 32], [1.5], ["7"], [null]])("rejects %j", (candidate) => {
    expect(new SeedShape().parse(candidate).isAccepted()).toBe(false);
  });
});
