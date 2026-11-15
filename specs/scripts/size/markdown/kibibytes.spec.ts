import { describe, expect, it } from "vitest";
import { Kibibytes } from "../../../../scripts/size/markdown/kibibytes.ts";

describe("Kibibytes", () => {
  it("shows one decimal and the unit", () => {
    expect(new Kibibytes(1536).text()).toBe("1.5 KiB");
  });
});
