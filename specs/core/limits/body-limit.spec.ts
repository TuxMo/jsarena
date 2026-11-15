import { BodyLimit } from "@src/core/limits/body-limit";
import { ByteSize } from "@src/core/limits/byte-size";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("BodyLimit", () => {
  it("keeps small routes at 4 KiB", () => {
    expect(BodyLimit.SMALL.size().bytes()).toBe(4_096);
  });
  it("gives strategy uploads 40 KiB", () => {
    expect(BodyLimit.STRATEGY_UPLOAD.size().bytes()).toBe(40_960);
  });
  it("gives replay uploads 1 MiB", () => {
    expect(BodyLimit.REPLAY_UPLOAD.size().bytes()).toBe(1_048_576);
  });
});

describe("BodyLimit properties", () => {
  const ceilings = [
    [BodyLimit.SMALL, 4_096],
    [BodyLimit.STRATEGY_UPLOAD, 40_960],
    [BodyLimit.REPLAY_UPLOAD, 1_048_576],
  ] as const;

  it.each(ceilings)(
    "admits a body of any size up to the ceiling and no larger %#",
    (limit, ceiling) => {
      const around = fc.integer({ min: ceiling - 50, max: ceiling + 50 });
      fc.assert(
        fc.property(around, (size) => {
          expect(ByteSize.bytes(size).isWithin(limit.size())).toBe(size <= ceiling);
        }),
      );
    },
  );
});
