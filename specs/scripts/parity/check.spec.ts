import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../scripts/parity/cli.ts", () => ({
  ParityCli: class {
    private readonly root: string;
    constructor(root: string) {
      this.root = root;
    }
    run = () => (this.root === process.cwd() ? 9 : 0);
  },
}));

afterEach(() => {
  process.exitCode = undefined;
  vi.resetModules();
});

describe("parity-check", () => {
  it("exits with the enforcement result for the current project", async () => {
    await import("../../../scripts/parity/check.ts");
    expect(process.exitCode).toBe(9);
  });
});
