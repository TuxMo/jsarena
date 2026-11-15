import variant from "@jitl/quickjs-wasmfile-release-sync";
import { specView } from "@specs/helpers/game/view";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import { LogBook } from "@src/core/sandbox/log-book";
import { GuestFile } from "@src/core/sandbox/quickjs/guest-files";
import { HostBinding, OutcomeLabel } from "@src/core/sandbox/quickjs/prelude";
import { GuestSession } from "@src/core/sandbox/quickjs/session";
import { newQuickJSWASMModuleFromVariant, type QuickJSWASMModule } from "quickjs-emscripten-core";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

const LIMITS = new ExecutionLimits({
  sourceBytes: 4096,
  memoryBytes: 4 * 1024 * 1024,
  stackBytes: 128 * 1024,
  guestMilliseconds: 250,
  resultBytes: 64,
  logEntries: 10,
  logBytes: 20,
  diagnosticCharacters: 60,
});

const VIEW = specView({ turn: 2 });

let quickjs: QuickJSWASMModule;
let session: GuestSession | undefined;
let logBook: LogBook;

beforeAll(async () => {
  quickjs = await newQuickJSWASMModuleFromVariant(variant);
});

afterEach(() => {
  session?.dispose();
  session = undefined;
});

function prepared(): GuestSession {
  logBook = new LogBook(LIMITS);
  const created = new GuestSession({ quickjs, limits: LIMITS, logBook });
  created.prepare(VIEW, LIMITS);
  session = created;
  return created;
}

function decideWith(strategy: string) {
  const ready = prepared();
  ready.evaluate(strategy, "strategy.js");
  return ready.evaluate(HostBinding.INVOKE.call(), GuestFile.HOST.name);
}

describe("prelude host bindings", () => {
  it("hides the log channel and raw view from guest code", () => {
    expect(prepared().evaluate("[typeof __jsarenaLog, typeof __jsarenaView]", "spec.js")).toEqual({
      succeeded: true,
      value: ["undefined", "undefined"],
    });
  });

  it("protects the invocation entry from being overwritten", () => {
    const forging =
      "globalThis.__jsarenaInvoke = () => ({ outcome: 'result', json: 'forged' }); function decide() { return { type: 'wait' }; }";
    expect(decideWith(forging)).toEqual({
      succeeded: true,
      value: 'result:{"type":"wait"}',
    });
  });

  it("replaces Math.random with a function that explains why it is unavailable", () => {
    expect(prepared().evaluate("Math.random()", "spec.js")).toMatchObject({
      succeeded: false,
      error: { message: "Math.random is not available. Strategies must be deterministic." },
    });
  });
});

describe("prelude console", () => {
  it("routes console.log to the log book, joining values with spaces", () => {
    prepared().evaluate("console.log('hi', 2)", "spec.js");
    expect(logBook.entries()).toEqual(["hi 2"]);
  });

  it("formats values that JSON cannot represent with String()", () => {
    prepared().evaluate("const loop = {}; loop.self = loop; console.log(loop)", "spec.js");
    expect(logBook.entries()).toEqual(["[object Object]"]);
  });

  it("formats undefined by name", () => {
    prepared().evaluate("console.log(undefined)", "spec.js");
    expect(logBook.entries()).toEqual(["undefined"]);
  });

  it("keeps console from being replaced by guest code", () => {
    prepared().evaluate("console = { log() {} }; console.log('kept')", "spec.js");
    expect(logBook.entries()).toEqual(["kept"]);
  });

  it("cuts an oversized line inside the guest before handing it to the host", () => {
    prepared().evaluate("console.log('x'.repeat(5000))", "spec.js");
    expect(logBook.entries()).toEqual(["[jsarena:logs-truncated]"]);
  });
});

describe("prelude invocation", () => {
  it("passes a parsed copy of the view to decide and serializes the result", () => {
    expect(
      decideWith(
        "function decide(state) { return { type: 'attack', target: 'turn' + state.turn }; }",
      ),
    ).toEqual({
      succeeded: true,
      value: 'result:{"type":"attack","target":"turn2"}',
    });
  });

  it("reports a missing decide function", () => {
    expect(decideWith("const plan = 1;")).toEqual({
      succeeded: true,
      value: "missing",
    });
  });

  it("reports an undefined result without serializing it", () => {
    expect(decideWith("function decide() {}")).toEqual({
      succeeded: true,
      value: "result",
    });
  });

  it("recognizes a promise result as async", () => {
    expect(decideWith("async function decide() { return { type: 'wait' }; }")).toEqual({
      succeeded: true,
      value: "async",
    });
  });

  it("recognizes a thenable function result as async", () => {
    const strategy =
      "function decide() { const thenable = () => {}; thenable.then = () => {}; return thenable; }";
    expect(decideWith(strategy)).toEqual({ succeeded: true, value: "async" });
  });

  it("reports a serialized result over the size limit without returning it", () => {
    expect(
      decideWith("function decide() { return { type: 'attack', target: 'x'.repeat(80) }; }"),
    ).toEqual({
      succeeded: true,
      value: "too-large",
    });
  });
});

describe("prelude invocation under hostile guest code", () => {
  it("answers in plain text that a poisoned toJSON cannot reshape", () => {
    const poisoned =
      "Object.prototype.toJSON = () => ({ outcome: 'constructor' }); Array.prototype.toJSON = () => 'x'; function decide() {}";
    expect(decideWith(poisoned)).toEqual({ succeeded: true, value: "result" });
  });

  it("keeps its own JSON functions when guest code replaces them", () => {
    const replaced =
      "JSON.stringify = () => '{\\\"type\\\":\\\"forged\\\"}'; JSON.parse = () => ({ turn: 99 }); function decide(state) { return { type: 'wait', turn: state.turn }; }";
    expect(decideWith(replaced)).toEqual({
      succeeded: true,
      value: 'result:{"type":"wait","turn":2}',
    });
  });
});
describe("HostBinding", () => {
  it("calls the invoke binding by name", () => {
    expect(HostBinding.INVOKE.call()).toBe("__jsarenaInvoke()");
  });
});
describe("OutcomeLabel", () => {
  it("prefixes a returned result with its label", () => {
    expect(OutcomeLabel.RESULT.prefix()).toBe("result:");
  });
});
