import { GuestErrorReport } from "@src/core/sandbox/quickjs/guest-error";
import { describe, expect, it } from "vitest";

describe("GuestErrorReport for interpreter limits", () => {
  it.each([
    ["interrupted", "timeout"],
    ["out of memory", "out-of-memory"],
    ["stack overflow", "stack-overflow"],
  ])("maps InternalError %s to %s", (message, kind) => {
    expect(
      new GuestErrorReport({
        name: "InternalError",
        message,
        stack: "    at decide (strategy.js:4:1)\n",
      }).diagnostic(),
    ).toEqual({
      kind,
      detail: message,
    });
  });

  it("treats any other InternalError as a runtime error", () => {
    expect(
      new GuestErrorReport({ name: "InternalError", message: "too many arguments" }).diagnostic(),
    ).toEqual({
      kind: "runtime-error",
      detail: "InternalError: too many arguments",
    });
  });
});

describe("GuestErrorReport for player errors", () => {
  it("labels a parse failure in the strategy as a syntax error with its line", () => {
    const error = {
      name: "SyntaxError",
      message: "expecting ')'",
      fileName: "strategy.js",
      lineNumber: 7,
    };
    expect(new GuestErrorReport(error).diagnostic()).toEqual({
      kind: "syntax-error",
      detail: "SyntaxError: expecting ')'",
      line: 7,
    });
  });

  it("labels a SyntaxError raised while running, such as bad JSON input, as a runtime error", () => {
    const error = {
      name: "SyntaxError",
      message: "unexpected token",
      stack: "    at parse (native)\n    at decide (strategy.js:2:10)\n",
    };
    expect(new GuestErrorReport(error).diagnostic()).toEqual({
      kind: "runtime-error",
      detail: "SyntaxError: unexpected token",
      line: 2,
    });
  });

  it("takes the line from the first strategy frame of the stack", () => {
    const stack =
      "    at helper (jsarena-prelude.js:9:3)\n    at decide (strategy.js:12:5)\n    at <eval> (strategy.js:20:1)\n";
    expect(
      new GuestErrorReport({ name: "TypeError", message: "x is undefined", stack }).diagnostic()
        .line,
    ).toBe(12);
  });

  it("omits the line when no strategy frame is present", () => {
    expect(
      new GuestErrorReport({
        name: "TypeError",
        message: "circular",
        stack: "    at stringify (native)\n",
      }).diagnostic(),
    ).toEqual({
      kind: "runtime-error",
      detail: "TypeError: circular",
    });
  });
});

describe("GuestErrorReport for thrown values that are not errors", () => {
  it.each([
    ["a string", "lost", "lost"],
    ["a number", 42, "42"],
    ["undefined", undefined, "undefined"],
    ["null", null, "null"],
    ["an object without name and message", { code: 7 }, '{"code":7}'],
    [
      "an object with a non-string message",
      { name: "Oops", message: 3 },
      '{"name":"Oops","message":3}',
    ],
  ])("describes %s as runtime-error text", (_description, thrown, detail) => {
    void _description;
    expect(new GuestErrorReport(thrown).diagnostic()).toEqual({ kind: "runtime-error", detail });
  });
  it("takes the line from the strategy's stack frame when the error came from parsing other text", () => {
    const thrown = {
      name: "SyntaxError",
      message: "unexpected end of JSON",
      fileName: "<input>",
      lineNumber: 1,
      stack: "    at parse (native)\n    at decide (strategy.js:4:30)\n",
    };
    expect(new GuestErrorReport(thrown).diagnostic()).toEqual({
      kind: "runtime-error",
      detail: "SyntaxError: unexpected end of JSON",
      line: 4,
    });
  });

  it.each([
    ["text", "x"],
    ["zero", 0],
    ["a fraction", 2.5],
  ])("ignores a line number that is %s", (_name, lineNumber) => {
    void _name;
    const thrown = { name: "Error", message: "odd", fileName: "strategy.js", lineNumber };
    expect(new GuestErrorReport(thrown).diagnostic()).toEqual({
      kind: "runtime-error",
      detail: "Error: odd",
    });
  });
});
