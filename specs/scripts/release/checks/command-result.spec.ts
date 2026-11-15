import { describe, expect, it, vi } from "vitest";
import { CommandResultCheck } from "../../../../scripts/release/checks/command-result.ts";

function outcome(passes: boolean) {
  const run = vi.fn(() => passes);
  const check = new CommandResultCheck("lint", { run });
  const result = check.result();
  return { result, run };
}

describe("CommandResultCheck", () => {
  it("passes when the pnpm script succeeds", () => {
    const { result } = outcome(true);
    expect([result.name, result.isPassed(), result.detail()]).toEqual([
      "command:lint",
      true,
      "pnpm run succeeded",
    ]);
  });

  it("fails when the pnpm script fails", () => {
    const { result } = outcome(false);
    expect([result.isPassed(), result.detail()]).toEqual([false, "pnpm run lint failed"]);
  });

  it("runs the named script once", () => {
    const { run } = outcome(true);
    expect(run.mock.calls).toEqual([["lint"]]);
  });
});
