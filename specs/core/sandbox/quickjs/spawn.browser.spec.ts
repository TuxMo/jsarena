import { SandboxWorkerFactory } from "@src/core/sandbox/quickjs/spawn";
import { afterEach, describe, expect, it } from "vitest";

let worker: Worker | undefined;

afterEach(() => {
  worker?.terminate();
});

describe("SandboxWorkerFactory", () => {
  it("starts a module worker that reports when the sandbox is ready", async () => {
    worker = new SandboxWorkerFactory().create();
    const first = await new Promise<unknown>((resolve) =>
      worker?.addEventListener("message", (event) => resolve(event.data), { once: true }),
    );
    expect(first).toEqual({ type: "ready" });
  });
});
