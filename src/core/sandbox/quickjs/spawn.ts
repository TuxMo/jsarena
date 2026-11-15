import type { WorkerFactory } from "../worker/link";
export class SandboxWorkerFactory implements WorkerFactory {
  create(): Worker {
    return new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  }
}
