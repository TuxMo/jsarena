import { afterEach, describe, expect, it, vi } from "vitest";

const constructed = vi.hoisted(() => vi.fn());

vi.mock("../../../scripts/size/cli.ts", () => ({
  SizeCli: class {
    constructor(...parameters: unknown[]) {
      constructed(...parameters);
    }
    run = () => 3;
  },
}));

const originalArguments = process.argv;

afterEach(() => {
  process.argv = originalArguments;
  process.exitCode = undefined;
  vi.resetModules();
  constructed.mockReset();
});

describe("size report", () => {
  it("runs the size cli with this project and its arguments, and exits with its code", async () => {
    process.argv = ["node", "report.ts", "out", "base-out"];
    await import("../../../scripts/size/report.ts");
    expect([constructed.mock.calls, process.exitCode]).toEqual([
      [[process.cwd(), ["out", "base-out"]]],
      3,
    ]);
  });
});
