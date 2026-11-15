import { MessageChannel, type MessagePort } from "node:worker_threads";
import { specView } from "@specs/helpers/game/view";
import type { DecisionResult } from "@src/core/contracts/decision";
import type { RunRequest, SandboxMessage } from "@src/core/sandbox/protocol";
import { SandboxHost, type SandboxPort } from "@src/core/sandbox/worker/host";
import { afterEach, describe, expect, it, vi } from "vitest";

const VIEW = specView();

const WAITED: DecisionResult = {
  decision: { kind: "action", action: { type: "wait" } },
  logs: ["1"],
};

let channel: MessageChannel;

afterEach(() => {
  channel.port1.close();
  channel.port2.close();
});

function nextMessage(port: MessagePort): Promise<SandboxMessage> {
  return new Promise((resolve) => port.once("message", resolve));
}

async function servedPort(run: (request: RunRequest) => DecisionResult): Promise<MessagePort> {
  channel = new MessageChannel();
  const ready = nextMessage(channel.port1);
  await new SandboxHost(channel.port2 as unknown as SandboxPort).serve(async () => ({ run }));
  channel.port2.start();
  await ready;
  return channel.port1;
}

describe("SandboxHost serve", () => {
  it("announces readiness once the runtime has loaded", async () => {
    channel = new MessageChannel();
    const ready = nextMessage(channel.port1);
    await new SandboxHost(channel.port2 as unknown as SandboxPort).serve(async () => ({
      run: () => WAITED,
    }));
    expect(await ready).toEqual({ type: "ready" });
  });

  it("answers a run with the runtime's result, tagged with the run ID", async () => {
    const port = await servedPort(() => WAITED);
    const answer = nextMessage(port);
    port.postMessage({ type: "run", runId: "run-7", request: { source: "anything", view: VIEW } });
    expect(await answer).toEqual({ type: "result", runId: "run-7", result: WAITED });
  });

  it("hands the runtime the source and view exactly as requested", async () => {
    const run = vi.fn(() => WAITED);
    const port = await servedPort(run);
    const answer = nextMessage(port);
    port.postMessage({
      type: "run",
      runId: "run-1",
      request: { source: "def decide(state): pass", view: VIEW },
    });
    await answer;
    expect(run).toHaveBeenCalledWith({ source: "def decide(state): pass", view: VIEW });
  });
  it("answers with a fault instead of staying silent when the runtime throws", async () => {
    const port = await servedPort(() => {
      throw new Error("broken runtime");
    });
    const answer = nextMessage(port);
    port.postMessage({ type: "run", runId: "run-9", request: { source: "x", view: VIEW } });
    expect(await answer).toEqual({
      type: "result",
      runId: "run-9",
      result: {
        decision: { kind: "fault", diagnostic: { kind: "invalid-response", detail: "decide" } },
        logs: [],
      },
    });
  });

  it("reports that it failed to start when the runtime cannot load", async () => {
    channel = new MessageChannel();
    const first = nextMessage(channel.port1);
    await new SandboxHost(channel.port2 as unknown as SandboxPort).serve(async () => {
      throw new Error("no wasm");
    });
    expect(await first).toEqual({ type: "failed" });
  });
});
