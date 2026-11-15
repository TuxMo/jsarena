import { ManualTimers } from "@specs/app/sync/timing/manual";
import { Backoff } from "@src/app/sync/timing/backoff";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function delaysAfter(waits: number): readonly number[] {
  const timers = new ManualTimers();
  const backoff = new Backoff(timers);
  for (let wait = 0; wait < waits; wait += 1) {
    backoff.wait(() => undefined);
  }
  return timers.delays;
}
describe("Backoff delays", () => {
  it("starts at one second", () => {
    expect(delaysAfter(1)).toEqual([1000]);
  });
  it("doubles with every failure", () => {
    expect(delaysAfter(4).slice(1)).toEqual([2000, 4000, 8000]);
  });
  it("stops growing at five minutes", () => {
    const delays = delaysAfter(31);
    expect([delays[8], delays[9], delays[30]]).toEqual([256_000, 300_000, 300_000]);
  });
});
describe("Backoff", () => {
  it("schedules each wait twice as long as the one before", () => {
    const timers = new ManualTimers();
    const backoff = new Backoff(timers);
    backoff.wait(() => undefined);
    backoff.wait(() => undefined);
    expect(timers.delays).toEqual([1000, 2000]);
  });
  it("starts the waits over after a reset", () => {
    const timers = new ManualTimers();
    const backoff = new Backoff(timers);
    backoff.wait(() => undefined);
    backoff.reset();
    backoff.wait(() => undefined);
    expect(timers.delays).toEqual([1000, 1000]);
  });
  it("hands back the cancel of the scheduled task", async () => {
    const timers = new ManualTimers();
    const ran: string[] = [];
    new Backoff(timers).wait(() => ran.push("late"))();
    await timers.advance(1000);
    expect(ran).toEqual([]);
  });
});

describe("Backoff delays properties", () => {
  const attempts = fc.integer({ min: 2, max: 400 });

  const oracleDelay = (attempt: number) => Math.min(1000 * 2 ** (attempt - 1), 300_000);

  it("starts at one second and never exceeds five minutes", () => {
    fc.assert(
      fc.property(attempts, (count) => {
        const delays = delaysAfter(count);
        expect(delays[0]).toBe(1000);
        expect(Math.max(...delays)).toBeLessThanOrEqual(300_000);
      }),
      { numRuns: 100 },
    );
  });
  it("every delay equals one second times two to the power of its attempt minus one, capped at five minutes", () => {
    fc.assert(
      fc.property(attempts, (count) => {
        const delays = delaysAfter(count);
        expect(delays).toStrictEqual(
          Array.from({ length: count }, (_, index) => oracleDelay(index + 1)),
        );
      }),
      { numRuns: 100 },
    );
  });
  it("never shortens a delay", () => {
    fc.assert(
      fc.property(attempts, (count) => {
        const delays = delaysAfter(count);
        const pairs = delays.slice(1).map((delay, index) => [delays[index] ?? 0, delay] as const);
        expect(pairs.map(([previous, next]) => next >= previous)).toStrictEqual(
          pairs.map(() => true),
        );
      }),
      { numRuns: 100 },
    );
  });
  it("restarts at one second after a reset whatever the failures before", () => {
    fc.assert(
      fc.property(attempts, (count) => {
        const timers = new ManualTimers();
        const backoff = new Backoff(timers);
        for (let wait = 0; wait < count; wait += 1) {
          backoff.wait(() => undefined);
        }
        backoff.reset();
        backoff.wait(() => undefined);
        expect(timers.delays.at(-1)).toBe(1000);
      }),
      { numRuns: 100 },
    );
  });
});
