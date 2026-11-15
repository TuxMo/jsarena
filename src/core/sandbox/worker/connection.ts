import { MessageType, type ResultMessage, type RunMessage, type SandboxMessage } from "../protocol";

type ResultListener = (message: ResultMessage) => void;
class Startup {
  private readonly ready = Promise.withResolvers<boolean>();
  private readonly timer: ReturnType<typeof setTimeout>;
  constructor(milliseconds: number) {
    this.timer = setTimeout(() => this.ready.resolve(false), milliseconds);
  }
  promise(): Promise<boolean> {
    return this.ready.promise;
  }
  settle(ready: boolean): void {
    clearTimeout(this.timer);
    this.ready.resolve(ready);
  }
}
class StartupSignal {
  static readonly READY = new StartupSignal(MessageType.READY, true);
  static readonly FAILED = new StartupSignal(MessageType.FAILED, false);
  private constructor(
    private readonly type: MessageType,
    private readonly ready: boolean,
  ) {}
  matches(message: SandboxMessage): boolean {
    return message.type === this.type.name;
  }
  settle(startup: Startup): void {
    startup.settle(this.ready);
  }
}
class StartupSignals {
  static readonly ALL = new StartupSignals([StartupSignal.READY, StartupSignal.FAILED]);
  private constructor(private readonly members: readonly StartupSignal[]) {}
  find(message: SandboxMessage): StartupSignal | undefined {
    return this.members.find((member) => member.matches(message));
  }
}
export class WorkerConnection {
  readonly #worker: Worker;
  readonly #startup: Startup;
  constructor(worker: Worker, startupMilliseconds: number, onResult: ResultListener) {
    this.#worker = worker;
    this.#startup = new Startup(startupMilliseconds);
    worker.addEventListener("error", () => this.#startup.settle(false));
    worker.addEventListener("message", ({ data }: MessageEvent<SandboxMessage>) =>
      this.#receive(data, onResult),
    );
  }
  ready(): Promise<boolean> {
    return this.#startup.promise();
  }
  send(message: RunMessage): void {
    this.#worker.postMessage(message);
  }
  terminate(): void {
    this.#startup.settle(false);
    this.#worker.terminate();
  }
  #receive(message: SandboxMessage, onResult: ResultListener): void {
    const signal = StartupSignals.ALL.find(message);
    if (signal !== undefined) {
      signal.settle(this.#startup);
      return;
    }
    onResult(message as ResultMessage);
  }
}
