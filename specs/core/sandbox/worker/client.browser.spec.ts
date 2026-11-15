import { specView } from "@specs/helpers/game/view";
import { SandboxWorkerFactory } from "@src/core/sandbox/quickjs/spawn";
import { RunCancelledError, SandboxClient } from "@src/core/sandbox/worker/client";
import type { WorkerFactory } from "@src/core/sandbox/worker/link";
import { SandboxTiming } from "@src/core/sandbox/worker/timing";
import { afterEach, describe, expect, it } from "vitest";

const VIEW = specView();

const WAIT = "function decide() { return { type: 'wait' }; }";
const ENDLESS = "function decide() { while (true) {} }";

let client: SandboxClient;

afterEach(() => {
  client.dispose();
});

function scriptedWorker(script: string): WorkerFactory {
  return {
    create: () => new Worker(URL.createObjectURL(new Blob([script], { type: "text/javascript" }))),
  };
}

describe("SandboxClient with the real sandbox worker", () => {
  it("returns the decision of a strategy", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 1_000,
      }),
    );
    expect(await client.decide({ source: WAIT, view: VIEW })).toEqual({
      decision: { kind: "action", action: { type: "wait" } },
      logs: [],
    });
  });

  it("ends a decision at the outer deadline and reports a timeout", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 30,
      }),
    );
    await client.decide({ source: WAIT, view: VIEW });
    expect(await client.decide({ source: ENDLESS, view: VIEW })).toEqual({
      decision: { kind: "fault", diagnostic: { kind: "timeout", detail: "30" } },
      logs: [],
    });
  });

  it("recovers with a fresh worker after a timeout", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 500,
      }),
    );
    await client.decide({ source: ENDLESS, view: VIEW });
    expect((await client.decide({ source: WAIT, view: VIEW })).decision.kind).toBe("action");
  });

  it("cancels a running decision promptly and stays usable", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 5_000,
      }),
    );
    await client.decide({ source: WAIT, view: VIEW });
    const started = performance.now();
    const running = client.decide({ source: ENDLESS, view: VIEW });
    client.cancel();
    await expect(running).rejects.toBeInstanceOf(RunCancelledError);
    expect(performance.now() - started).toBeLessThan(1_000);
    expect((await client.decide({ source: WAIT, view: VIEW })).decision.kind).toBe("action");
  });

  it("cancels a decision that is already executing in the worker", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 5_000,
      }),
    );
    await client.decide({ source: WAIT, view: VIEW });
    const running = client.decide({ source: ENDLESS, view: VIEW });
    setTimeout(() => client.cancel(), 20);
    await expect(running).rejects.toBeInstanceOf(RunCancelledError);
  });

  it("stops a running decision when disposed instead of leaving it waiting", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 5_000,
      }),
    );
    await client.decide({ source: WAIT, view: VIEW });
    const running = client.decide({ source: ENDLESS, view: VIEW });
    setTimeout(() => client.dispose(), 20);
    await expect(running).rejects.toBeInstanceOf(RunCancelledError);
  });

  it("ignores a cancel when nothing is running", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 1_000,
      }),
    );
    client.cancel();
    expect((await client.decide({ source: WAIT, view: VIEW })).decision.kind).toBe("action");
  });

  it("refuses a second decision while one is running", async () => {
    client = new SandboxClient(
      new SandboxWorkerFactory(),
      new SandboxTiming({
        startupMilliseconds: 10_000,
        deadlineMilliseconds: 1_000,
      }),
    );
    const first = client.decide({ source: WAIT, view: VIEW });
    await expect(client.decide({ source: WAIT, view: VIEW })).rejects.toThrow(
      "A decision is already running",
    );
    await first;
  });
});

describe("SandboxClient with unusual workers", () => {
  it("reports the runtime as unavailable when the worker never becomes ready", async () => {
    client = new SandboxClient(
      scriptedWorker(""),
      new SandboxTiming({
        startupMilliseconds: 50,
        deadlineMilliseconds: 1_000,
      }),
    );
    expect(await client.decide({ source: WAIT, view: VIEW })).toEqual({
      decision: { kind: "fault", diagnostic: { kind: "runtime-unavailable", detail: "50" } },
      logs: [],
    });
  });

  it("reports the runtime as unavailable when the worker fails to load", async () => {
    client = new SandboxClient(
      scriptedWorker("throw new Error('broken');"),
      new SandboxTiming({
        startupMilliseconds: 5_000,
        deadlineMilliseconds: 1_000,
      }),
    );
    expect((await client.decide({ source: WAIT, view: VIEW })).decision).toMatchObject({
      kind: "fault",
      diagnostic: { kind: "runtime-unavailable" },
    });
  });

  it("ignores answers that belong to a different run", async () => {
    const echo = `
      postMessage({ type: "ready" });
      onmessage = (event) => {
        const wait = { decision: { kind: "action", action: { type: "wait" } }, logs: ["current"] };
        postMessage({ type: "result", runId: "stale-" + event.data.runId, result: { ...wait, logs: ["stale"] } });
        postMessage({ type: "result", runId: event.data.runId, result: wait });
      };`;
    client = new SandboxClient(
      scriptedWorker(echo),
      new SandboxTiming({
        startupMilliseconds: 5_000,
        deadlineMilliseconds: 1_000,
      }),
    );
    expect((await client.decide({ source: WAIT, view: VIEW })).logs).toEqual(["current"]);
  });
});
