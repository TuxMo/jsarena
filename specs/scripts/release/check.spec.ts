import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../scripts/release/cli.ts", () => ({
  ReleaseCli: class {
    private readonly directory: string;
    constructor(directory: string) {
      this.directory = directory;
    }
    run = () => (this.directory === process.cwd() ? 7 : 0);
  },
}));

afterEach(() => {
  process.exitCode = undefined;
  vi.resetModules();
});

describe("check-release", () => {
  it("exits with the code of the release check run in the current directory", async () => {
    await import("../../../scripts/release/check.ts");
    expect(process.exitCode).toBe(7);
  });
});
