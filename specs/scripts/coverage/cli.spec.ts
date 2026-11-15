import { afterEach, describe, expect, it, vi } from "vitest";
import { CoverageCli } from "../../../scripts/coverage/cli.ts";

const constructed = vi.hoisted(() => vi.fn());
const write = vi.hoisted(() => vi.fn());

vi.mock("../../../scripts/coverage/tool.ts", () => ({
  CoverageTool: class {
    constructor(...parameters: unknown[]) {
      constructed(...parameters);
    }
    write = write;
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
  constructed.mockReset();
  write.mockReset();
});

describe("CoverageCli", () => {
  it("writes the reports labelled with the short commit", () => {
    new CoverageCli("/project", "0123456789abcdef").run();
    expect(constructed).toHaveBeenCalledWith("/project", "0123456");
  });

  it("labels the reports as local when no commit is known", () => {
    new CoverageCli("/project", undefined).run();
    expect(constructed).toHaveBeenCalledWith("/project", "local");
  });

  it("labels the reports as local when the commit is empty", () => {
    new CoverageCli("/project", "").run();
    expect(constructed).toHaveBeenCalledWith("/project", "local");
  });

  it("returns success when the reports are written", () => {
    expect(new CoverageCli("/project", "abc").run()).toBe(0);
  });

  it("says what went wrong and returns failure when the reports cannot be written", () => {
    write.mockImplementation(() => {
      throw new Error("Run pnpm coverage first");
    });
    const written: string[] = [];
    vi.spyOn(process.stderr, "write").mockImplementation((text) => {
      written.push(String(text));
      return true;
    });
    expect([new CoverageCli("/project", "abc").run(), written.join("")]).toEqual([
      1,
      "Run pnpm coverage first\n",
    ]);
  });
});
