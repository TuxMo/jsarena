import { specView } from "@specs/helpers/game/view";
import type { DecisionResult } from "@src/core/contracts/decision";
import { CheckedSandbox } from "@src/core/sandbox/checked-sandbox";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import type { SourceSandbox } from "@src/core/sandbox/protocol";
import fc from "fast-check";
import { describe, expect, it, type Mock, vi } from "vitest";

const VIEW = specView();

const WAITED: DecisionResult = { decision: { kind: "action", action: { type: "wait" } }, logs: [] };

const REQUEST = { source: "x", view: VIEW };

type SpySandbox = {
  decide: Mock<SourceSandbox["decide"]>;
  cancel: Mock<SourceSandbox["cancel"]>;
  dispose: Mock<SourceSandbox["dispose"]>;
};

function spy(answer: unknown = WAITED): SpySandbox {
  return {
    decide: vi.fn<SourceSandbox["decide"]>().mockResolvedValue(answer as DecisionResult),
    cancel: vi.fn(),
    dispose: vi.fn(),
  };
}

function checked(factory: () => SourceSandbox): CheckedSandbox {
  return new CheckedSandbox({ language: "javascript", factory, limits: ExecutionLimits.DEFAULT });
}

const CRASHED: DecisionResult = {
  decision: { kind: "fault", diagnostic: { kind: "invalid-response", detail: "decide" } },
  logs: [],
};

describe("CheckedSandbox after a runtime crash", () => {
  it("passes on the crash as a fault", async () => {
    expect(await checked(() => spy(CRASHED)).decide(REQUEST)).toEqual(CRASHED);
  });

  it("replaces a runtime that reports it crashed while answering", async () => {
    const crashed = spy(CRASHED);
    const start = vi.fn(() => crashed);
    const sandbox = checked(start);
    await sandbox.decide(REQUEST);
    await sandbox.decide(REQUEST);
    expect([crashed.dispose.mock.calls.length, start.mock.calls.length]).toEqual([2, 2]);
  });
});

describe("CheckedSandbox", () => {
  it("starts its runtime on the first decision and reuses it", async () => {
    const start = vi.fn(() => spy());
    const sandbox = checked(start);
    expect(start).not.toHaveBeenCalled();
    await sandbox.decide(REQUEST);
    await sandbox.decide(REQUEST);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("passes on an answer the arena accepts", async () => {
    expect(await checked(() => spy()).decide(REQUEST)).toEqual(WAITED);
  });

  it("replaces a forged answer with a fault", async () => {
    const forged = spy({ decision: { kind: "action", action: { type: "win" } }, logs: [] });
    expect(await checked(() => forged).decide(REQUEST)).toEqual({
      decision: { kind: "fault", diagnostic: { kind: "invalid-response", detail: "javascript" } },
      logs: [],
    });
  });

  it("discards a runtime that forged an answer", async () => {
    const forged = spy({ decision: { kind: "action", action: { type: "win" } }, logs: [] });
    await checked(() => forged).decide(REQUEST);
    expect(forged.dispose).toHaveBeenCalledTimes(1);
  });

  it("starts a fresh runtime for the decision after a forged answer", async () => {
    const forged = spy({ decision: { kind: "action", action: { type: "win" } }, logs: [] });
    const start = vi.fn(() => forged);
    const sandbox = checked(start);
    await sandbox.decide(REQUEST);
    await sandbox.decide(REQUEST);
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("does nothing on cancel or dispose before its runtime has started", () => {
    const start = vi.fn(() => spy());
    const sandbox = checked(start);
    sandbox.cancel();
    sandbox.dispose();
    expect(start).not.toHaveBeenCalled();
  });

  it("cancels its running runtime", async () => {
    const runtime = spy();
    const sandbox = checked(() => runtime);
    await sandbox.decide(REQUEST);
    sandbox.cancel();
    expect(runtime.cancel).toHaveBeenCalledTimes(1);
  });

  it("starts a fresh runtime after being disposed", async () => {
    const start = vi.fn(() => spy());
    const sandbox = checked(start);
    await sandbox.decide(REQUEST);
    sandbox.dispose();
    await sandbox.decide(REQUEST);
    expect(start).toHaveBeenCalledTimes(2);
  });
});

const FORGED_FAULT = {
  decision: { kind: "fault", diagnostic: { kind: "invalid-response", detail: "javascript" } },
  logs: [],
};
describe("CheckedSandbox answer guard properties", () => {
  it("passes on an answer unchanged or replaces it with the invalid-response fault", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.anything().filter((value) => value !== undefined),
        async (answer) => {
          const result = await checked(() => spy(answer)).decide(REQUEST);
          expect([answer, FORGED_FAULT]).toContainEqual(result);
        },
      ),
    );
  });
  it("replaces a valid answer carrying any extra top-level key", async () => {
    await fc.assert(
      fc.asyncProperty(fc.stringMatching(/^x[a-z]{1,8}$/), fc.jsonValue(), async (key, value) => {
        const result = await checked(() => spy({ ...WAITED, [key]: value })).decide(REQUEST);
        expect(result).toEqual(FORGED_FAULT);
      }),
    );
  });
  it("replaces an action outside the allowed shape", async () => {
    await fc.assert(
      fc.asyncProperty(fc.stringMatching(/^[a-z]{1,8}$/), async (type) => {
        fc.pre(!["move", "attack", "wait"].includes(type));
        const forged = { decision: { kind: "action", action: { type } }, logs: [] };
        expect(await checked(() => spy(forged)).decide(REQUEST)).toEqual(FORGED_FAULT);
      }),
    );
  });
});
