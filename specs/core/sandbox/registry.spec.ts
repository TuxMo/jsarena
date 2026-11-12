import { specView } from "@specs/helpers/game/view";
import type { DecisionResult } from "@src/core/contracts/decision";
import type { SourceSandbox } from "@src/core/sandbox/protocol";
import { RuntimeRegistry } from "@src/core/sandbox/registry";
import { describe, expect, it, type Mock, vi } from "vitest";

const VIEW = specView();

const WAITED: DecisionResult = { decision: { kind: "action", action: { type: "wait" } }, logs: [] };

type SpySandbox = {
  decide: Mock<SourceSandbox["decide"]>;
  cancel: Mock<SourceSandbox["cancel"]>;
  dispose: Mock<SourceSandbox["dispose"]>;
};

function sandbox(): SpySandbox {
  return {
    decide: vi.fn<SourceSandbox["decide"]>().mockResolvedValue(WAITED),
    cancel: vi.fn(),
    dispose: vi.fn(),
  };
}

describe("RuntimeRegistry", () => {
  it("lists the languages it can run", () => {
    const registry = new RuntimeRegistry(
      new Map<string, () => SourceSandbox>([
        ["javascript", sandbox],
        ["python", sandbox],
      ]),
    );
    expect(registry.languages()).toEqual(["javascript", "python"]);
  });

  it("sends a strategy's source to the runtime for its language", async () => {
    const javascript = sandbox();
    const python = sandbox();
    const registry = new RuntimeRegistry(
      new Map([
        ["javascript", () => javascript],
        ["python", () => python],
      ]),
    );
    await registry.decide({
      strategy: { language: "python", source: "def decide(state): ..." },
      view: VIEW,
    });
    expect([javascript.decide.mock.calls.length, python.decide.mock.calls]).toEqual([
      0,
      [[{ source: "def decide(state): ...", view: VIEW }]],
    ]);
  });

  it("returns the runtime's result unchanged", async () => {
    const registry = new RuntimeRegistry(new Map([["javascript", sandbox]]));
    expect(
      await registry.decide({ strategy: { language: "javascript", source: "x" }, view: VIEW }),
    ).toEqual(WAITED);
  });

  it("starts a runtime only when a strategy in that language first runs", async () => {
    const start = vi.fn(sandbox);
    const registry = new RuntimeRegistry(new Map([["javascript", start]]));
    expect(start).not.toHaveBeenCalled();
    await registry.decide({ strategy: { language: "javascript", source: "x" }, view: VIEW });
    await registry.decide({ strategy: { language: "javascript", source: "y" }, view: VIEW });
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("faults a runtime answer the arena does not accept, and replaces that runtime", async () => {
    const forged = sandbox();
    forged.decide.mockResolvedValue({
      decision: { kind: "action", action: { type: "win" } },
      logs: [],
    } as unknown as DecisionResult);
    const start = vi.fn(() => forged);
    const registry = new RuntimeRegistry(new Map([["javascript", start]]));
    const result = await registry.decide({
      strategy: { language: "javascript", source: "x" },
      view: VIEW,
    });
    await registry.decide({ strategy: { language: "javascript", source: "x" }, view: VIEW });
    expect([result, forged.dispose.mock.calls.length, start.mock.calls.length]).toEqual([
      {
        decision: { kind: "fault", diagnostic: { kind: "invalid-response", detail: "javascript" } },
        logs: [],
      },
      2,
      2,
    ]);
  });
  it("faults a strategy whose language has no runtime", async () => {
    const registry = new RuntimeRegistry(new Map([["javascript", sandbox]]));
    expect(
      await registry.decide({ strategy: { language: "cobol", source: "x" }, view: VIEW }),
    ).toEqual({
      decision: { kind: "fault", diagnostic: { kind: "unsupported-language", detail: "cobol" } },
      logs: [],
    });
  });

  it("says whether it supports a language", () => {
    const registry = new RuntimeRegistry(new Map([["javascript", sandbox]]));
    expect([registry.supports("javascript"), registry.supports("python")]).toEqual([true, false]);
  });

  it("stops every runtime that has started", async () => {
    const javascript = sandbox();
    const python = sandbox();
    const registry = new RuntimeRegistry(
      new Map([
        ["javascript", () => javascript],
        ["python", () => python],
      ]),
    );
    await registry.decide({ strategy: { language: "javascript", source: "x" }, view: VIEW });
    registry.cancel();
    expect([javascript.cancel.mock.calls.length, python.cancel.mock.calls.length]).toEqual([1, 0]);
  });

  it("disposes started runtimes and starts fresh ones afterwards", async () => {
    const start = vi.fn(sandbox);
    const registry = new RuntimeRegistry(new Map([["javascript", start]]));
    await registry.decide({ strategy: { language: "javascript", source: "x" }, view: VIEW });
    const first = start.mock.results[0]?.value as ReturnType<typeof sandbox>;
    registry.dispose();
    await registry.decide({ strategy: { language: "javascript", source: "x" }, view: VIEW });
    expect([first.dispose.mock.calls.length, start.mock.calls.length]).toEqual([1, 2]);
  });
});
