import { specView } from "@specs/helpers/game/view";
import { FakeWorker } from "@specs/helpers/platform/worker";
import { WorkerLink } from "@src/core/sandbox/worker/link";
import { describe, expect, it, vi } from "vitest";

function linked() {
  const workers: FakeWorker[] = [];
  const onResult = vi.fn();
  const link = new WorkerLink({
    workers: {
      create: () => {
        const worker = new FakeWorker();
        workers.push(worker);
        return worker.asWorker();
      },
    },
    startupMilliseconds: 1_000,
    onResult,
  });
  return { link, workers, onResult };
}

describe("WorkerLink", () => {
  it("starts one worker and waits for it to be ready", async () => {
    const { link, workers } = linked();
    workers[0]?.answer({ type: "ready" });
    expect([await link.ready(), workers.length]).toEqual([true, 1]);
  });

  it("sends messages to the current worker", () => {
    const { link, workers } = linked();
    link.send({ type: "run", runId: "a", request: { source: "x", view: VIEW } });
    expect(workers[0]?.posted).toHaveLength(1);
  });

  it("replaces the worker on restart", () => {
    const { link, workers } = linked();
    link.restart();
    expect([workers.length, workers[0]?.terminated, workers[1]?.terminated]).toEqual([
      2,
      true,
      false,
    ]);
  });

  it("passes the new worker's results on after a restart", () => {
    const { link, workers, onResult } = linked();
    link.restart();
    workers[1]?.answer({ type: "result", runId: "a", result: {} });
    expect(onResult).toHaveBeenCalledTimes(1);
  });

  it("terminates the current worker", () => {
    const { link, workers } = linked();
    link.terminate();
    expect(workers[0]?.terminated).toBe(true);
  });

  it("explains that the runtime did not start within the startup deadline", () => {
    expect(linked().link.unavailable()).toEqual({
      decision: { kind: "fault", diagnostic: { kind: "runtime-unavailable", detail: "1000" } },
      logs: [],
    });
  });
});

const VIEW = specView();
