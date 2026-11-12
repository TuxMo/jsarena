import { afterEach, describe, expect, it, vi } from "vitest";

const report = vi.hoisted(() => ({ lines: ["PASS  commands  ok"], passed: true }));

const runPnpmScript = vi.hoisted(() => vi.fn(() => true));

vi.mock("../../../scripts/release/report.ts", () => ({
  gitFacts: vi.fn(() => ({})),
  runPnpmScript,
  releaseReport: vi.fn((_facts: unknown, runScript: (script: string) => boolean) => {
    runScript("lint");
    return report;
  }),
}));

afterEach(() => {
  process.exitCode = undefined;
  vi.restoreAllMocks();
  vi.resetModules();
});

async function runScript(passed: boolean): Promise<string> {
  report.passed = passed;
  const written: string[] = [];
  vi.spyOn(process.stdout, "write").mockImplementation((text) => {
    written.push(String(text));
    return true;
  });
  await import("../../../scripts/release/check.ts");
  return written.join("");
}

describe("check-release", () => {
  it("prints every report line", async () => {
    expect(await runScript(true)).toBe("PASS  commands  ok\n");
  });

  it("exits cleanly when the release is ready", async () => {
    await runScript(true);
    expect(process.exitCode).toBe(0);
  });

  it("exits with a failure when any check fails", async () => {
    await runScript(false);
    expect(process.exitCode).toBe(1);
  });
  it("runs each command in the directory it was started from", async () => {
    await runScript(true);
    expect(runPnpmScript).toHaveBeenCalledWith("lint", process.cwd());
  });
});
