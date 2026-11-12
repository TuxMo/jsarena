import { afterEach, describe, expect, it, vi } from "vitest";

const writeCoverageReports = vi.hoisted(() => vi.fn());

vi.mock("../../../scripts/coverage/files.ts", () => ({ writeCoverageReports }));

afterEach(() => {
  process.exitCode = undefined;
  vi.restoreAllMocks();
  vi.resetModules();
  vi.unstubAllEnvs();
  writeCoverageReports.mockReset();
});

async function runScript(): Promise<string> {
  const written: string[] = [];
  vi.spyOn(process.stderr, "write").mockImplementation((text) => {
    written.push(String(text));
    return true;
  });
  await import("../../../scripts/coverage/report.ts");
  return written.join("");
}

describe("coverage-report", () => {
  it("writes the reports for this project, labelled with the short commit", async () => {
    vi.stubEnv("GITHUB_SHA", "0123456789abcdef");
    await runScript();
    expect(writeCoverageReports).toHaveBeenCalledWith(process.cwd(), "0123456");
  });

  it("labels the reports as local when no commit is known", async () => {
    vi.stubEnv("GITHUB_SHA", undefined);
    await runScript();
    expect(writeCoverageReports).toHaveBeenCalledWith(process.cwd(), "local");
  });

  it("labels the reports as local when the commit is empty", async () => {
    vi.stubEnv("GITHUB_SHA", "");
    await runScript();
    expect(writeCoverageReports).toHaveBeenCalledWith(process.cwd(), "local");
  });

  it("exits cleanly when the reports are written", async () => {
    vi.stubEnv("GITHUB_SHA", "abc");
    await runScript();
    expect(process.exitCode).toBeUndefined();
  });

  it("says what went wrong and fails when the reports cannot be written", async () => {
    writeCoverageReports.mockImplementation(() => {
      throw new Error("Run pnpm coverage first");
    });
    const message = await runScript();
    expect([message, process.exitCode]).toEqual(["Run pnpm coverage first\n", 1]);
  });
});
