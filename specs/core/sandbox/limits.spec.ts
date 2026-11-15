import { ExecutionLimits, ShortenedText } from "@src/core/sandbox/limits";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("ShortenedText", () => {
  const limits = new ExecutionLimits({
    ...ExecutionLimits.DEFAULT.values(),
    diagnosticCharacters: 5,
  });
  const { diagnosticCharacters } = limits.values();
  it("keeps a detail that fits", () => {
    expect(new ShortenedText("abcde", diagnosticCharacters).text()).toBe("abcde");
  });
  it("cuts a long detail to the limit and marks the cut", () => {
    expect(new ShortenedText("abcdefgh", diagnosticCharacters).text()).toBe("abcd…");
  });
});
describe("ExecutionLimits admitsLogs", () => {
  const limits = new ExecutionLimits({
    ...ExecutionLimits.DEFAULT.values(),
    logEntries: 2,
    logBytes: 10,
  });
  it("admits lines within the entry and byte budgets", () => {
    expect(limits.admitsLogs(["12345", "67890"])).toBe(true);
  });
  it("refuses more lines than the entry budget", () => {
    expect(limits.admitsLogs(["a", "b", "c"])).toBe(false);
  });
  it("refuses lines over the byte budget, counted in UTF-8 bytes", () => {
    expect(limits.admitsLogs(["ghosts👻👻"])).toBe(false);
  });
});
describe("ExecutionLimits sourceSize", () => {
  it("allows 32 KiB of strategy source by default", () => {
    expect(ExecutionLimits.DEFAULT.sourceSize().bytes()).toBe(32_768);
  });
});

const utf8Bytes = (lines: readonly string[]) =>
  lines.reduce((total, line) => total + new TextEncoder().encode(line).length, 0);
describe("ExecutionLimits.admitsLogs properties", () => {
  const settings = { ...ExecutionLimits.DEFAULT.values(), logEntries: 5, logBytes: 40 };
  const limits = new ExecutionLimits(settings);
  const lines = fc.array(fc.string({ maxLength: 12 }), { maxLength: 8 });
  it("admits lines exactly when both the entry and the UTF-8 byte budgets hold", () => {
    fc.assert(
      fc.property(lines, (candidate) => {
        const within = candidate.length <= 5 && utf8Bytes(candidate) <= 40;
        expect(limits.admitsLogs(candidate)).toBe(within);
      }),
    );
  });
  it("refuses any logs beyond the default entry budget", () => {
    const { logEntries } = ExecutionLimits.DEFAULT.values();
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 50 }), (extra) => {
        const flood = Array.from({ length: logEntries + extra }, () => "");
        expect(ExecutionLimits.DEFAULT.admitsLogs(flood)).toBe(false);
      }),
    );
  });
});
describe("ShortenedText properties", () => {
  it("never exceeds the limit and keeps text that fits unchanged", () => {
    fc.assert(
      fc.property(fc.string(), fc.integer({ min: 1, max: 40 }), (text, limit) => {
        const shortened = new ShortenedText(text, limit).text();
        expect(shortened.length).toBeLessThanOrEqual(Math.max(limit, 0));
        expect(text.length <= limit ? shortened === text : shortened.endsWith("…")).toBe(true);
      }),
    );
  });
});
