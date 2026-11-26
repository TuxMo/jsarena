import { afterEach, describe, expect, it, vi } from "vitest";
import { ParityCli } from "../../../scripts/parity/cli.ts";

const violations = vi.hoisted(() => vi.fn<() => readonly string[]>(() => []));

vi.mock("../../../scripts/parity/enforcement/parity-enforcement.ts", () => ({
  ParityEnforcement: class {
    violations = violations;
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
  violations.mockReset();
  violations.mockReturnValue([]);
});

describe("ParityCli", () => {
  it("accepts complete matching evidence", () => {
    expect(new ParityCli("/project").run()).toBe(0);
  });

  it("rejects incomplete or mismatching evidence and lists every violation", () => {
    violations.mockReturnValue(["Mismatch: landing/desktop", "Missing artifact: tracks/mobile"]);
    const write = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    expect(new ParityCli("/project").run()).toBe(1);
    expect(write).toHaveBeenCalledWith(
      "Mismatch: landing/desktop\nMissing artifact: tracks/mobile\n",
    );
  });
});
