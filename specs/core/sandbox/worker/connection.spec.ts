import { specView } from "@specs/helpers/game/view";
import { FakeWorker } from "@specs/helpers/platform/worker";
import { WorkerConnection } from "@src/core/sandbox/worker/connection";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.useRealTimers();
});

const RESULT = {
  type: "result",
  runId: "a",
  result: { decision: { kind: "action", action: { type: "wait" } }, logs: [] },
};

describe("WorkerConnection", () => {
  it("is ready once the worker says so", async () => {
    const worker = new FakeWorker();
    const connection = new WorkerConnection(worker.asWorker(), 1_000, () => undefined);
    worker.answer({ type: "ready" });
    expect(await connection.ready()).toBe(true);
  });

  it("is not ready when the worker fails to load", async () => {
    const worker = new FakeWorker();
    const connection = new WorkerConnection(worker.asWorker(), 1_000, () => undefined);
    worker.fail();
    expect(await connection.ready()).toBe(false);
  });

  it("is not ready as soon as the worker reports that it failed to start", async () => {
    const worker = new FakeWorker();
    const connection = new WorkerConnection(worker.asWorker(), 60_000, () => undefined);
    worker.answer({ type: "failed" });
    expect(await connection.ready()).toBe(false);
  });

  it("stops waiting for startup once terminated", async () => {
    vi.useFakeTimers();
    const worker = new FakeWorker();
    const connection = new WorkerConnection(worker.asWorker(), 50, () => undefined);
    connection.terminate();
    expect([vi.getTimerCount(), await connection.ready()]).toEqual([0, false]);
  });

  it("is not ready when the worker stays silent past the startup deadline", async () => {
    vi.useFakeTimers();
    const connection = new WorkerConnection(new FakeWorker().asWorker(), 50, () => undefined);
    vi.advanceTimersByTime(50);
    expect(await connection.ready()).toBe(false);
  });

  it("passes every other message on as a result", () => {
    const worker = new FakeWorker();
    const onResult = vi.fn();
    new WorkerConnection(worker.asWorker(), 1_000, onResult);
    worker.answer(RESULT);
    expect(onResult).toHaveBeenCalledWith(RESULT);
  });

  it("sends messages to the worker and terminates it", () => {
    const worker = new FakeWorker();
    const connection = new WorkerConnection(worker.asWorker(), 1_000, () => undefined);
    const message = { type: "run" as const, runId: "a", request: { source: "x", view: VIEW } };
    connection.send(message);
    connection.terminate();
    expect([worker.posted, worker.terminated]).toEqual([[message], true]);
  });
});

const VIEW = specView();
