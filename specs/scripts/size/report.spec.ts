import { afterEach, describe, expect, it, vi } from "vitest";

const writeSizeReport = vi.hoisted(() => vi.fn(() => true));

vi.mock("../../../scripts/size/files.ts", () => ({ writeSizeReport }));

const originalArguments = process.argv;

afterEach(() => {
  process.argv = originalArguments;
  process.exitCode = undefined;
  vi.restoreAllMocks();
  vi.resetModules();
  writeSizeReport.mockReset();
  writeSizeReport.mockReturnValue(true);
});

async function runScript(...args: string[]): Promise<string> {
  process.argv = ["node", "report.ts", ...args];
  const written: string[] = [];
  vi.spyOn(process.stderr, "write").mockImplementation((text) => {
    written.push(String(text));
    return true;
  });
  await import("../../../scripts/size/report.ts");
  return written.join("");
}

describe("size report", () => {
  it("measures the dist folder of this project by default", async () => {
    await runScript();
    expect(writeSizeReport).toHaveBeenCalledWith(process.cwd(), "dist", undefined);
  });

  it("measures the build it is given and compares with a base build", async () => {
    await runScript("out", "base-out");
    expect(writeSizeReport).toHaveBeenCalledWith(process.cwd(), "out", "base-out");
  });

  it("exits cleanly when the landing page is within budget", async () => {
    await runScript();
    expect(process.exitCode).toBeUndefined();
  });

  it("fails and says why when the landing page is over budget", async () => {
    writeSizeReport.mockReturnValue(false);
    const message = await runScript();
    expect([message, process.exitCode]).toEqual([
      "The landing page is over its size budget. See size-report.md.\n",
      1,
    ]);
  });

  it("says what went wrong and fails when it cannot measure the build", async () => {
    writeSizeReport.mockImplementation(() => {
      throw new Error("Run pnpm build first");
    });
    const message = await runScript();
    expect([message, process.exitCode]).toEqual(["Run pnpm build first\n", 1]);
  });
});
