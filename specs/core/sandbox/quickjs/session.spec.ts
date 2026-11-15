import variant from "@jitl/quickjs-wasmfile-release-sync";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import { LogBook } from "@src/core/sandbox/log-book";
import { GuestSession } from "@src/core/sandbox/quickjs/session";
import {
  newQuickJSWASMModuleFromVariant,
  type QuickJSContext,
  type QuickJSRuntime,
  type QuickJSWASMModule,
} from "quickjs-emscripten-core";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

const LIMITS = new ExecutionLimits({
  sourceBytes: 4096,
  memoryBytes: 4 * 1024 * 1024,
  stackBytes: 128 * 1024,
  guestMilliseconds: 50,
  resultBytes: 64,
  logEntries: 10,
  logBytes: 200,
  diagnosticCharacters: 60,
});

let quickjs: QuickJSWASMModule;
let session: GuestSession;

beforeAll(async () => {
  quickjs = await newQuickJSWASMModuleFromVariant(variant);
});

afterEach(() => {
  session.dispose();
});

function openSession(): GuestSession {
  session = new GuestSession({ quickjs, limits: LIMITS, logBook: new LogBook(LIMITS) });
  return session;
}

describe("GuestSession.evaluate", () => {
  it("returns the dumped value of successful code", () => {
    expect(openSession().evaluate("({ total: 1 + 2 })", "spec.js")).toEqual({
      succeeded: true,
      value: { total: 3 },
    });
  });

  it("returns the dumped error of failing code", () => {
    expect(openSession().evaluate("null.x", "spec.js")).toMatchObject({
      succeeded: false,
      error: { name: "TypeError" },
    });
  });

  it("reports a thrown undefined as a failure", () => {
    expect(openSession().evaluate("throw undefined", "spec.js")).toEqual({
      succeeded: false,
      error: undefined,
    });
  });

  it("runs without Date", () => {
    expect(openSession().evaluate("typeof Date", "spec.js")).toEqual({
      succeeded: true,
      value: "undefined",
    });
  });

  it("stops code that outlasts the guest budget once the clock has started", () => {
    const started = openSession();
    started.startClock(LIMITS.values().guestMilliseconds);
    expect(started.evaluate("while (true) {}", "spec.js")).toMatchObject({
      succeeded: false,
      error: { name: "InternalError", message: "interrupted" },
    });
  });

  it("measures the guest budget from the clock start, not from session creation", async () => {
    const delayed = openSession();
    await new Promise((resolve) => setTimeout(resolve, LIMITS.values().guestMilliseconds * 2));
    delayed.startClock(LIMITS.values().guestMilliseconds);
    expect(delayed.evaluate("1 + 1", "spec.js")).toEqual({ succeeded: true, value: 2 });
  });
});

describe("GuestSession setup failure", () => {
  it("releases its runtime when the guest context cannot be created", () => {
    session = openSession();
    const runtimes: QuickJSRuntime[] = [];
    const failing = {
      newRuntime: (options: Parameters<QuickJSWASMModule["newRuntime"]>[0]) => {
        const runtime = quickjs.newRuntime(options);
        runtimes.push(runtime);
        runtime.newContext = () => {
          throw new Error("no context");
        };
        return runtime;
      },
    } as unknown as QuickJSWASMModule;
    expect(
      () => new GuestSession({ quickjs: failing, limits: LIMITS, logBook: new LogBook(LIMITS) }),
    ).toThrow("no context");
    expect(runtimes.map((runtime) => runtime.alive)).toEqual([false]);
  });

  it("releases its context and runtime when console.log cannot be installed", () => {
    session = openSession();
    const made: { runtime?: QuickJSRuntime; context?: QuickJSContext } = {};
    const failing = {
      newRuntime: (options: Parameters<QuickJSWASMModule["newRuntime"]>[0]) => {
        const runtime = quickjs.newRuntime(options);
        const newContext = runtime.newContext.bind(runtime);
        runtime.newContext = (contextOptions) => {
          const context = newContext(contextOptions);
          context.newFunction = () => {
            throw new Error("no log");
          };
          made.context = context;
          return context;
        };
        made.runtime = runtime;
        return runtime;
      },
    } as unknown as QuickJSWASMModule;
    expect(
      () => new GuestSession({ quickjs: failing, limits: LIMITS, logBook: new LogBook(LIMITS) }),
    ).toThrow("no log");
    expect([made.context?.alive, made.runtime?.alive]).toEqual([false, false]);
  });
});
