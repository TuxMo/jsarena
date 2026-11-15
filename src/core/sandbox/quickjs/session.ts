import {
  type QuickJSContext,
  type QuickJSHandle,
  type QuickJSRuntime,
  type QuickJSWASMModule,
  shouldInterruptAfterDeadline,
} from "quickjs-emscripten-core";
import type { PlayerView } from "../../contracts/view";
import type { ExecutionLimits } from "../limits";
import type { LogBook } from "../log-book";
import { GuestFile } from "./guest-files";
import { HostBinding, Prelude } from "./prelude";
export type Evaluation =
  | { readonly succeeded: true; readonly value: unknown }
  | { readonly succeeded: false; readonly error: unknown };
export type SessionOptions = {
  readonly quickjs: QuickJSWASMModule;
  readonly limits: ExecutionLimits;
  readonly logBook: LogBook;
};
class ReleaseOnFailure {
  constructor(private readonly release: () => void) {}
  around<Value>(work: () => Value): Value {
    try {
      return work();
    } catch (error) {
      this.release();
      throw error;
    }
  }
}
class GuestResources {
  private static readonly INTRINSICS = {
    BaseObjects: true,
    Eval: true,
    Date: false,
    JSON: true,
    RegExp: true,
    MapSet: true,
    Promise: true,
    TypedArrays: false,
    Proxy: false,
    BigInt: false,
  } as const;
  constructor(private readonly options: SessionOptions) {}
  runtime(): QuickJSRuntime {
    const { limits, quickjs } = this.options;
    const { memoryBytes, stackBytes } = limits.values();
    return quickjs.newRuntime({ memoryLimitBytes: memoryBytes, maxStackSizeBytes: stackBytes });
  }
  contextIn(runtime: QuickJSRuntime): QuickJSContext {
    const intrinsics = GuestResources.INTRINSICS;
    return new ReleaseOnFailure(() => runtime.dispose()).around(() =>
      runtime.newContext({ intrinsics }),
    );
  }
}
export class GuestSession {
  readonly #runtime: QuickJSRuntime;
  readonly #context: QuickJSContext;
  constructor(options: SessionOptions) {
    const resources = new GuestResources(options);
    this.#runtime = resources.runtime();
    this.#context = resources.contextIn(this.#runtime);
    new ReleaseOnFailure(() => this.dispose()).around(() => this.#installLog(options.logBook));
  }
  startClock(milliseconds: number): void {
    this.#runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + milliseconds));
  }
  prepare(view: PlayerView, limits: ExecutionLimits): void {
    const viewText = this.#context.newString(JSON.stringify(view));
    viewText.consume((handle) => this.#setGlobal(HostBinding.VIEW.name, handle));
    const prelude = this.#context.evalCode(new Prelude(limits).source(), GuestFile.PRELUDE.name);
    const loaded = this.#context.unwrapResult(prelude);
    loaded.dispose();
  }
  evaluate(code: string, fileName: string): Evaluation {
    const result = this.#context.evalCode(code, fileName);
    if (result.error !== undefined) {
      return { succeeded: false, error: this.#dumped(result.error) };
    }
    return { succeeded: true, value: this.#dumped(result.value) };
  }
  dispose(): void {
    this.#context.dispose();
    this.#runtime.dispose();
  }
  #installLog(logBook: LogBook): void {
    const log = this.#context.newFunction(HostBinding.LOG.name, (line) => {
      logBook.record(this.#context.getString(line));
    });
    log.consume((handle) => this.#setGlobal(HostBinding.LOG.name, handle));
  }
  #setGlobal(name: string, handle: QuickJSHandle): void {
    this.#context.setProp(this.#context.global, name, handle);
  }
  #dumped(handle: QuickJSHandle): unknown {
    return handle.consume((owned) => this.#context.dump(owned));
  }
}
