import {
  MESSAGE_TYPES,
  type ResultMessage,
  type RunMessage,
  type SandboxMessage,
} from "../protocol";

type Startup = { readonly promise: Promise<boolean>; readonly settle: (ready: boolean) => void };

type ResultListener = (message: ResultMessage) => void;

const STARTUP_SIGNALS: ReadonlyMap<string, boolean> = new Map([
  [MESSAGE_TYPES.ready, true],
  [MESSAGE_TYPES.failed, false],
]);

export class WorkerConnection {
  readonly #worker: Worker;
  readonly #startup: Startup;

  constructor(worker: Worker, startupMilliseconds: number, onResult: ResultListener) {
    this.#worker = worker;
    this.#startup = startup(startupMilliseconds);
    worker.addEventListener("error", () => this.#startup.settle(false));
    worker.addEventListener("message", ({ data }: MessageEvent<SandboxMessage>) =>
      this.#receive(data, onResult),
    );
  }

  ready(): Promise<boolean> {
    return this.#startup.promise;
  }

  send(message: RunMessage): void {
    this.#worker.postMessage(message);
  }

  terminate(): void {
    this.#startup.settle(false);
    this.#worker.terminate();
  }

  #receive(message: SandboxMessage, onResult: ResultListener): void {
    const signal = STARTUP_SIGNALS.get(message.type);
    if (signal !== undefined) {
      this.#startup.settle(signal);
      return;
    }
    onResult(message as ResultMessage);
  }
}

function startup(milliseconds: number): Startup {
  const ready = Promise.withResolvers<boolean>();
  const timer = setTimeout(() => ready.resolve(false), milliseconds);
  const settle = (value: boolean) => {
    clearTimeout(timer);
    ready.resolve(value);
  };
  return { promise: ready.promise, settle };
}
