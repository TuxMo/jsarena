import { Latest } from "@src/app/remote/latest";
import { describe, expect, it } from "vitest";

describe("Latest", () => {
  it("accepts the answer of the only call", async () => {
    const accepted: number[] = [];
    new Latest().guard(Promise.resolve(1), (value) => accepted.push(value));
    await Promise.resolve();
    expect(accepted).toEqual([1]);
  });
  it("ignores the answer of a call that a newer call superseded", async () => {
    const accepted: number[] = [];
    const latest = new Latest();
    const slow = Promise.withResolvers<number>();
    latest.guard(slow.promise, (value) => accepted.push(value));
    latest.guard(Promise.resolve(2), (value) => accepted.push(value));
    slow.resolve(99);
    await slow.promise;
    await Promise.resolve();
    expect(accepted).toEqual([2]);
  });
});
