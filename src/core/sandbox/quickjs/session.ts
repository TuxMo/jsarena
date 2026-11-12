import {
  type QuickJSContext,
  type QuickJSRuntime,
  type QuickJSWASMModule,
  shouldInterruptAfterDeadline,
} from "quickjs-emscripten-core";
import type { PlayerView } from "../../contracts/view";
import type { ExecutionLimits } from "../limits";
import type { LogBook } from "../log-book";
import { HOST_BINDINGS, PRELUDE_FILE, preludeFor } from "./prelude";

const INTRINSICS = {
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

export type Evaluation =
  | { readonly succeeded: true; readonly value: unknown }
  | { readonly succeeded: false; readonly error: unknown };

export type SessionOptions = {
  readonly quickjs: QuickJSWASMModule;
  readonly limits: ExecutionLimits;
  readonly logBook: LogBook;
};

export class GuestSession {
  readonly #runtime: QuickJSRuntime;
  readonly #context: QuickJSContext;

  constructor(options: SessionOptions) {
    const { limits } = options;
    this.#runtime = options.quickjs.newRuntime({
      memoryLimitBytes: limits.memoryBytes,
      maxStackSizeBytes: limits.stackBytes,
    });
    this.#context = releasingOnFailure(
      () => this.#runtime.dispose(),
      () => this.#runtime.newContext({ intrinsics: INTRINSICS }),
    );
    releasingOnFailure(
      () => this.dispose(),
      () => this.#installLog(options.logBook),
    );
  }

  startClock(milliseconds: number): void {
    this.#runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + milliseconds));
  }

  prepare(view: PlayerView, limits: ExecutionLimits): void {
    this.#context
      .newString(JSON.stringify(view))
      .consume((handle) => this.#context.setProp(this.#context.global, HOST_BINDINGS.view, handle));
    this.#context.unwrapResult(this.#context.evalCode(preludeFor(limits), PRELUDE_FILE)).dispose();
  }

  evaluate(code: string, fileName: string): Evaluation {
    const result = this.#context.evalCode(code, fileName);
    if (result.error !== undefined) {
      return {
        succeeded: false,
        error: result.error.consume((handle) => this.#context.dump(handle)),
      };
    }
    return { succeeded: true, value: result.value.consume((handle) => this.#context.dump(handle)) };
  }

  dispose(): void {
    this.#context.dispose();
    this.#runtime.dispose();
  }

  #installLog(logBook: LogBook): void {
    const log = this.#context.newFunction(HOST_BINDINGS.log, (line) => {
      logBook.record(this.#context.getString(line));
    });
    log.consume((handle) => this.#context.setProp(this.#context.global, HOST_BINDINGS.log, handle));
  }
}

function releasingOnFailure<Value>(release: () => void, work: () => Value): Value {
  try {
    return work();
  } catch (error) {
    release();
    throw error;
  }
}
