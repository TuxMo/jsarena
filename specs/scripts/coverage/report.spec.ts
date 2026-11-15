import { afterEach, describe, expect, it, vi } from "vitest";

const constructed = vi.hoisted(() => vi.fn());

vi.mock("../../../scripts/coverage/cli.ts", () => ({
  CoverageCli: class {
    constructor(...parameters: unknown[]) {
      constructed(...parameters);
    }
    run = () => 5;
  },
}));

afterEach(() => {
  process.exitCode = undefined;
  vi.resetModules();
  vi.unstubAllEnvs();
  constructed.mockReset();
});

describe("coverage-report", () => {
  it("runs the coverage cli for this project and commit, and exits with its code", async () => {
    vi.stubEnv("GITHUB_SHA", "abc");
    await import("../../../scripts/coverage/report.ts");
    expect([constructed.mock.calls, process.exitCode]).toEqual([[[process.cwd(), "abc"]], 5]);
  });
});
