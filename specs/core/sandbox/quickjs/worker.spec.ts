import { specView } from "@specs/helpers/game/view";
import type { RunMessage, SandboxMessage } from "@src/core/sandbox/protocol";
import { afterEach, describe, expect, it, vi } from "vitest";

const VIEW = specView();

class FakePort {
  readonly posted: SandboxMessage[] = [];
  #listener: ((event: MessageEvent<RunMessage>) => void) | undefined;

  postMessage(message: SandboxMessage): void {
    this.posted.push(message);
  }

  addEventListener(_type: "message", listener: (event: MessageEvent<RunMessage>) => void): void {
    this.#listener = listener;
  }

  send(message: RunMessage): void {
    this.#listener?.({ data: message } as MessageEvent<RunMessage>);
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function startWorker(): Promise<FakePort> {
  const port = new FakePort();
  vi.stubGlobal("self", port);
  await import("@src/core/sandbox/quickjs/worker");
  await vi.waitFor(() => expect(port.posted).toContainEqual({ type: "ready" }));
  return port;
}

describe("QuickJS sandbox worker", () => {
  it("announces that it is ready once QuickJS has loaded", async () => {
    expect((await startWorker()).posted).toEqual([{ type: "ready" }]);
  });

  it("answers a run with the strategy's decision", async () => {
    const port = await startWorker();
    port.send({
      type: "run",
      runId: "run-1",
      request: { source: "function decide() { return { type: 'wait' }; }", view: VIEW },
    });
    expect(port.posted.at(-1)).toEqual({
      type: "result",
      runId: "run-1",
      result: { decision: { kind: "action", action: { type: "wait" } }, logs: [] },
    });
  });
});
