import variant from "@jitl/quickjs-wasmfile-release-sync";
import type { PlayerView } from "@src/core/contracts/view";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import { LogMarker } from "@src/core/sandbox/log-book";
import { GuestRunner } from "@src/core/sandbox/quickjs/runner";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import { beforeAll, describe, expect, it } from "vitest";

const SPEC_LIMITS = new ExecutionLimits({
  sourceBytes: 2048,
  memoryBytes: 4 * 1024 * 1024,
  stackBytes: 128 * 1024,
  guestMilliseconds: 250,
  resultBytes: 256,
  logEntries: 3,
  logBytes: 40,
  diagnosticCharacters: 60,
});

const view: PlayerView = {
  turn: 3,
  self: { id: "hero", x: 1, y: 2, health: 10 },
  map: {
    width: 2,
    height: 3,
    cells: [
      ["floor", "floor"],
      ["wall", "floor"],
      ["floor", "exit"],
    ],
  },
  enemies: [{ id: "ghost", x: 1, y: 1, health: 4, distance: 1 }],
};

let runner: GuestRunner;

beforeAll(async () => {
  runner = new GuestRunner(await newQuickJSWASMModuleFromVariant(variant), SPEC_LIMITS);
});

function run(source: string) {
  return runner.run({ source, view });
}

describe("GuestRunner decisions", () => {
  it("shortens a long error message to the diagnostic limit", () => {
    const { decision } = run("function decide() { throw new Error('x'.repeat(500)); }");
    const detail = decision.kind === "fault" ? decision.diagnostic.detail : "";
    expect([detail.length, detail.startsWith("Error: xxx"), detail.endsWith("…")]).toEqual([
      60,
      true,
      true,
    ]);
  });

  it("returns the action a strategy chooses", () => {
    expect(
      run('function decide() { return { type: "move", direction: "east" }; }').decision,
    ).toEqual({
      kind: "action",
      action: { type: "move", direction: "east" },
    });
  });

  it("gives the strategy the player view", () => {
    const source =
      "function decide(state) { return { type: 'attack', target: state.enemies[0].id + state.self.x }; }";
    expect(run(source).decision).toEqual({
      kind: "action",
      action: { type: "attack", target: "ghost1" },
    });
  });

  it("validates the returned shape", () => {
    expect(run("function decide() { return { type: 'fly' }; }").decision).toEqual({
      kind: "invalid",
      diagnostic: { kind: "invalid-result", detail: "unknown-type" },
    });
  });

  it("does not keep globals between decisions", () => {
    const source =
      "var count = (typeof count === 'number' ? count : 0) + 1; function decide() { return { type: 'attack', target: 'n' + count }; }";
    run(source);
    expect(run(source).decision).toEqual({
      kind: "action",
      action: { type: "attack", target: "n1" },
    });
  });
});

describe("GuestRunner logs", () => {
  it("captures console.log output as text", () => {
    const source =
      "function decide(state) { console.log('turn', state.turn, { ok: true }); return { type: 'wait' }; }";
    expect(run(source).logs).toEqual(['turn 3 {"ok":true}']);
  });

  it("keeps only the allowed number of entries and marks the truncation", () => {
    const source =
      "function decide() { for (let i = 0; i < 10; i++) console.log(i); return { type: 'wait' }; }";
    expect(run(source).logs).toEqual(["0", "1", "2", LogMarker.TRUNCATED.text()]);
  });

  it("stops logging once the byte budget is spent", () => {
    const source =
      "function decide() { console.log('x'.repeat(30)); console.log('y'.repeat(30)); return { type: 'wait' }; }";
    expect(run(source).logs).toEqual(["x".repeat(30), LogMarker.TRUNCATED.text()]);
  });

  it("keeps logs written before a fault", () => {
    expect(
      run("function decide() { console.log('before'); throw new Error('boom'); }").logs,
    ).toEqual(["before"]);
  });
});

describe("GuestRunner faults", () => {
  it("reports a syntax error with its line", () => {
    expect(run("function decide() {\n  return {\n}}}").decision).toEqual({
      kind: "fault",
      diagnostic: {
        kind: "syntax-error",
        detail: "SyntaxError: unexpected token in expression: '}'",
        line: 3,
      },
    });
  });

  it("reports a thrown error with the strategy line that threw", () => {
    expect(run("function decide() {\n\n  throw new TypeError('lost');\n}").decision).toEqual({
      kind: "fault",
      diagnostic: { kind: "runtime-error", detail: "TypeError: lost", line: 3 },
    });
  });

  it("reports a thrown string as the error text", () => {
    expect(run("function decide() { throw 'lost my way'; }").decision).toEqual({
      kind: "fault",
      diagnostic: { kind: "runtime-error", detail: "lost my way" },
    });
  });

  it("reports a thrown undefined as a fault rather than success", () => {
    expect(run("function decide() { throw undefined; }").decision).toEqual({
      kind: "fault",
      diagnostic: { kind: "runtime-error", detail: "undefined" },
    });
  });

  it("reports a thrown error-like object by its name and message", () => {
    expect(
      run("function decide() { throw { name: 'LostError', message: 'no path' }; }").decision,
    ).toEqual({
      kind: "fault",
      diagnostic: { kind: "runtime-error", detail: "LostError: no path" },
    });
  });

  it("drops a reported line that lies past the end of the strategy", () => {
    const { decision } = run(
      'throw { name: "Error", message: "m", fileName: "strategy.js", lineNumber: 9999 };',
    );
    expect(decision).toEqual({
      kind: "fault",
      diagnostic: { kind: "runtime-error", detail: "Error: m" },
    });
  });
  it("reports a circular result without pointing at a strategy line", () => {
    const source =
      "function decide() {\n  const action = { type: 'wait' };\n  action.self = action;\n  return action;\n}";
    const { decision } = run(source);
    expect(decision).toMatchObject({ kind: "fault", diagnostic: { kind: "runtime-error" } });
    expect("diagnostic" in decision && decision.diagnostic.line).toBeUndefined();
  });

  it("reports a thrown plain object as JSON", () => {
    expect(run("function decide() { throw { code: 7 }; }").decision).toEqual({
      kind: "fault",
      diagnostic: { kind: "runtime-error", detail: '{"code":7}' },
    });
  });

  it("reports a strategy with no decide function", () => {
    expect(run("const decision = { type: 'wait' };").decision).toEqual({
      kind: "fault",
      diagnostic: { kind: "missing-entry", detail: "decide" },
    });
  });

  it("stops an endless loop inside decide", () => {
    expect(run("function decide() { while (true) {} }").decision).toMatchObject({
      kind: "fault",
      diagnostic: { kind: "timeout" },
    });
  });

  it("counts top-level code against the same budget", () => {
    expect(
      run("while (true) {}\nfunction decide() { return { type: 'wait' }; }").decision,
    ).toMatchObject({
      kind: "fault",
      diagnostic: { kind: "timeout" },
    });
  });

  it("stops serialization that never finishes", () => {
    const source = "function decide() { return { type: 'wait', toJSON() { while (true) {} } }; }";
    expect(run(source).decision).toMatchObject({ kind: "fault", diagnostic: { kind: "timeout" } });
  });

  it("reports runaway recursion as a stack overflow", () => {
    expect(run("function decide() { return decide(); }").decision).toMatchObject({
      kind: "fault",
      diagnostic: { kind: "stack-overflow" },
    });
  });

  it("reports an allocation beyond the heap limit as out of memory", () => {
    const source =
      "function decide() { return { type: 'attack', target: 'x'.repeat(8 * 1024 * 1024) }; }";
    expect(run(source).decision).toMatchObject({
      kind: "fault",
      diagnostic: { kind: "out-of-memory" },
    });
  });

  it("ends a gradual allocation flood with a fault instead of running on", () => {
    const source =
      "function decide() { const all = []; while (true) all.push('x'.repeat(100000) + all.length); }";
    expect(run(source).decision.kind).toBe("fault");
  });

  it("keeps working after an out-of-memory fault", () => {
    run("function decide() { return { type: 'attack', target: 'x'.repeat(8 * 1024 * 1024) }; }");
    expect(run("function decide() { return { type: 'wait' }; }").decision.kind).toBe("action");
  });

  it("refuses source larger than the limit before running it", () => {
    expect(
      run(`function decide() { return { type: 'wait' }; }\n//${"x".repeat(2048)}`).decision,
    ).toEqual({
      kind: "fault",
      diagnostic: { kind: "source-too-large", detail: "2048" },
    });
  });
});

describe("GuestRunner unsupported results", () => {
  it("rejects an async strategy with a helpful kind", () => {
    expect(run("async function decide() { return { type: 'wait' }; }").decision).toEqual({
      kind: "invalid",
      diagnostic: { kind: "unsupported-result", detail: "decide" },
    });
  });

  it("rejects a result larger than the limit", () => {
    const source = "function decide() { return { type: 'attack', target: 'x'.repeat(300) }; }";
    expect(run(source).decision).toEqual({
      kind: "invalid",
      diagnostic: { kind: "result-too-large", detail: "256" },
    });
  });
});

describe("GuestRunner capabilities", () => {
  function probe(expression: string) {
    return run(`function decide() { return { type: 'attack', target: String(${expression}) }; }`)
      .decision;
  }

  it.each([
    "Date",
    "fetch",
    "setTimeout",
    "XMLHttpRequest",
    "WebSocket",
    "require",
    "process",
    "importScripts",
  ])("has no %s", (name) => {
    expect(probe(`typeof ${name}`)).toEqual({
      kind: "action",
      action: { type: "attack", target: "undefined" },
    });
  });

  it("treats a poisoned toJSON as the strategy's own bad answer", () => {
    const source =
      "Object.prototype.toJSON = () => ({ outcome: 'constructor' }); function decide() { return { type: 'wait' }; }";
    expect(run(source).decision).toEqual({
      kind: "invalid",
      diagnostic: { kind: "invalid-result", detail: "unknown-type" },
    });
  });

  it("refuses Math.random", () => {
    expect(
      run("function decide() { return { type: 'attack', target: 'r' + Math.random() }; }").decision,
    ).toMatchObject({
      kind: "fault",
      diagnostic: { kind: "runtime-error" },
    });
  });

  it("cannot see the host's private log channel", () => {
    expect(probe("typeof __jsarenaLog")).toEqual({
      kind: "action",
      action: { type: "attack", target: "undefined" },
    });
  });
});
