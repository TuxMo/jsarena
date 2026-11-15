import { EventLog } from "@src/core/limits/event-log";
import { SlidingWindow } from "@src/core/limits/sliding-window";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const WINDOW = new SlidingWindow(3, 60_000);
const NOW = 1_000_000;
const admit = (events: number[]) => () => WINDOW.admit(new EventLog(events), NOW);
describe("SlidingWindow.admit", () => {
  it("allows when there are no events", () => {
    expect(admit([])).not.toThrow();
  });
  it("allows while events in the window are below the limit", () => {
    expect(admit([NOW - 10, NOW - 20])).not.toThrow();
  });
  it("denies when events in the window reach the limit", () => {
    expect(admit([NOW - 30_000, NOW - 20_000, NOW - 10_000])).toThrow(
      expect.objectContaining({ retryAfterSeconds: 30 }),
    );
  });
  it("ignores events at or before the window start", () => {
    expect(admit([NOW - 60_000, NOW - 70_000, NOW - 80_000])).not.toThrow();
  });
  it("waits only for the event that frees the next slot", () => {
    const events = [NOW - 50_000, NOW - 40_000, NOW - 30_000, NOW - 20_000];
    expect(admit(events)).toThrow(expect.objectContaining({ retryAfterSeconds: 20 }));
  });
  it("accepts events in any order", () => {
    const events = [NOW - 10_000, NOW - 30_000, NOW - 20_000];
    expect(admit(events)).toThrow(expect.objectContaining({ retryAfterSeconds: 30 }));
  });
  it("rounds the wait up to a whole second", () => {
    const events = [NOW - 58_001, NOW - 100, NOW - 50];
    expect(admit(events)).toThrow(expect.objectContaining({ retryAfterSeconds: 2 }));
  });
  it("clamps the wait to one second at least", () => {
    const events = [NOW - 59_999, NOW - 100, NOW - 50];
    expect(admit(events)).toThrow(expect.objectContaining({ retryAfterSeconds: 1 }));
  });
  it("clamps the wait to the window at most", () => {
    const events = [NOW + 500_000, NOW + 500_001, NOW + 500_002];
    expect(admit(events)).toThrow(expect.objectContaining({ retryAfterSeconds: 60 }));
  });
  it("does not change the events it is given", () => {
    const events = [NOW - 10_000, NOW - 30_000, NOW - 20_000];
    expect(admit(events)).toThrow();
    expect(events).toEqual([NOW - 10_000, NOW - 30_000, NOW - 20_000]);
  });
});
describe("SlidingWindow properties", () => {
  type Denial = { readonly at: number; readonly seconds: number; readonly accepted: number[] };
  const limits = fc.record({
    limit: fc.integer({ min: 1, max: 6 }),
    duration: fc.integer({ min: 1, max: 120 }).map((seconds) => seconds * 1000),
  });
  const gaps = fc.array(fc.integer({ min: 0, max: 40_000 }), { minLength: 1, maxLength: 60 });

  function replay(window: SlidingWindow, spacing: readonly number[]) {
    const accepted: number[] = [];
    const denials: Denial[] = [];
    let now = 0;
    for (const gap of spacing) {
      now += gap;
      try {
        window.admit(new EventLog(accepted), now);
        accepted.push(now);
      } catch (error) {
        const { retryAfterSeconds } = error as { retryAfterSeconds: number };
        denials.push({ at: now, seconds: retryAfterSeconds, accepted: [...accepted] });
      }
    }
    return { accepted, denials };
  }

  it("never accepts more than the limit within any window of the policy length", () => {
    fc.assert(
      fc.property(limits, gaps, ({ limit, duration }, spacing) => {
        const { accepted } = replay(new SlidingWindow(limit, duration), spacing);
        const busiest = accepted.map(
          (time) => accepted.filter((other) => other <= time && other > time - duration).length,
        );
        expect(Math.max(0, ...busiest)).toBeLessThanOrEqual(limit);
      }),
    );
  });

  it("bounds every denial between one second and the window and accepts a retry after it", () => {
    fc.assert(
      fc.property(limits, gaps, ({ limit, duration }, spacing) => {
        const window = new SlidingWindow(limit, duration);
        const { denials } = replay(window, spacing);
        for (const denial of denials) {
          expect(denial.seconds).toBeGreaterThanOrEqual(1);
          expect(denial.seconds).toBeLessThanOrEqual(duration / 1000);
          expect(() =>
            window.admit(new EventLog(denial.accepted), denial.at + denial.seconds * 1000),
          ).not.toThrow();
        }
      }),
    );
  });

  it("denies every attempt that finds the limit already reached in the window", () => {
    fc.assert(
      fc.property(limits, fc.integer({ min: 0, max: 1_000_000 }), ({ limit, duration }, now) => {
        const full = Array.from({ length: limit }, (_, index) => now - index);
        expect(() => new SlidingWindow(limit, duration).admit(new EventLog(full), now)).toThrow();
      }),
    );
  });
});
