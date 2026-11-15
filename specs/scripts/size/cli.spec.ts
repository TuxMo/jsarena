import { afterEach, describe, expect, it, vi } from "vitest";
import { SizeCli } from "../../../scripts/size/cli.ts";

const constructed = vi.hoisted(() => vi.fn());
const run = vi.hoisted(() => vi.fn(() => true));

vi.mock("../../../scripts/size/tool.ts", () => ({
  SizeTool: class {
    constructor(...parameters: unknown[]) {
      constructed(...parameters);
    }
    run = run;
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
  constructed.mockReset();
  run.mockReset();
  run.mockReturnValue(true);
});

function stderr(): string[] {
  const written: string[] = [];
  vi.spyOn(process.stderr, "write").mockImplementation((text) => {
    written.push(String(text));
    return true;
  });
  return written;
}

describe("SizeCli", () => {
  it("measures the dist folder by default", () => {
    new SizeCli("/project", []).run();
    expect(constructed).toHaveBeenCalledWith("/project", "dist", undefined);
  });

  it("measures the build it is given and compares with a base build", () => {
    new SizeCli("/project", ["out", "base-out"]).run();
    expect(constructed).toHaveBeenCalledWith("/project", "out", "base-out");
  });

  it("returns success when the landing page is within budget", () => {
    expect(new SizeCli("/project", []).run()).toBe(0);
  });

  it("returns failure and says why when the landing page is over budget", () => {
    run.mockReturnValue(false);
    const written = stderr();
    expect([new SizeCli("/project", []).run(), written.join("")]).toEqual([
      1,
      "The landing page is over its size budget. See size-report.md.\n",
    ]);
  });

  it("says what went wrong and returns failure when it cannot measure the build", () => {
    run.mockImplementation(() => {
      throw new Error("Run pnpm build first");
    });
    const written = stderr();
    expect([new SizeCli("/project", []).run(), written.join("")]).toEqual([
      1,
      "Run pnpm build first\n",
    ]);
  });
});
