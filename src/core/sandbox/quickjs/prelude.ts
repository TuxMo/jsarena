import type { ExecutionLimits } from "../limits";

export const PRELUDE_FILE = "jsarena-prelude.js";

export const HOST_FILE = "jsarena-host.js";

export const HOST_BINDINGS = {
  log: "__jsarenaLog",
  view: "__jsarenaView",
  invoke: "__jsarenaInvoke",
} as const;

export const INVOCATION_OUTCOMES = {
  missing: "missing",
  async: "async",
  tooLarge: "too-large",
  result: "result",
} as const;

export type InvocationOutcome = {
  readonly outcome: (typeof INVOCATION_OUTCOMES)[keyof typeof INVOCATION_OUTCOMES];
  readonly json?: string;
};

export const INVOCATION = `${HOST_BINDINGS.invoke}()`;

export const RESULT_PREFIX = `${INVOCATION_OUTCOMES.result}:`;

export function preludeFor(limits: ExecutionLimits): string {
  return `"use strict";
(() => {
  const send = globalThis.${HOST_BINDINGS.log};
  const stringify = JSON.stringify;
  const parse = JSON.parse;
  const viewText = globalThis.${HOST_BINDINGS.view};
  delete globalThis.${HOST_BINDINGS.log};
  delete globalThis.${HOST_BINDINGS.view};
  const format = (value) => {
    if (typeof value === "string") return value;
    try {
      const text = stringify(value);
      return text === undefined ? String(value) : text;
    } catch {
      return String(value);
    }
  };
  const log = (...values) => send(values.map(format).join(" ").slice(0, ${limits.logBytes + 1}));
  Object.defineProperty(globalThis, "console", { value: Object.freeze({ log }) });
  Math.random = () => {
    throw new Error("Math.random is not available. Strategies must be deterministic.");
  };
  const isThenable = (value) =>
    value !== null && (typeof value === "object" || typeof value === "function") && typeof value.then === "function";
  const invoke = () => {
    if (typeof decide !== "function") return "${INVOCATION_OUTCOMES.missing}";
    const result = decide(parse(viewText));
    if (isThenable(result)) return "${INVOCATION_OUTCOMES.async}";
    const json = stringify(result);
    if (typeof json !== "string") return "${INVOCATION_OUTCOMES.result}";
    if (json.length > ${limits.resultBytes}) return "${INVOCATION_OUTCOMES.tooLarge}";
    return "${RESULT_PREFIX}" + json;
  };
  Object.defineProperty(globalThis, "${HOST_BINDINGS.invoke}", { value: invoke });
})();`;
}
