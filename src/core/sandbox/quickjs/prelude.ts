import type { ExecutionLimits } from "../limits";
import { EntryPoint } from "../protocol";
export class HostBinding {
  static readonly LOG = new HostBinding("__jsarenaLog");
  static readonly VIEW = new HostBinding("__jsarenaView");
  static readonly INVOKE = new HostBinding("__jsarenaInvoke");
  private constructor(readonly name: string) {}
  call(): string {
    return `${this.name}()`;
  }
}
export class OutcomeLabel<Name extends string = string> {
  static readonly MISSING = new OutcomeLabel("missing");
  static readonly ASYNC = new OutcomeLabel("async");
  static readonly TOO_LARGE = new OutcomeLabel("too-large");
  static readonly RESULT = new OutcomeLabel("result");
  private constructor(readonly name: Name) {}
  prefix(): string {
    return `${this.name}:`;
  }
}
export type OutcomeLabelName =
  | typeof OutcomeLabel.MISSING.name
  | typeof OutcomeLabel.ASYNC.name
  | typeof OutcomeLabel.TOO_LARGE.name
  | typeof OutcomeLabel.RESULT.name;
export class OutcomeLabels {
  static readonly ALL = new OutcomeLabels([
    OutcomeLabel.MISSING,
    OutcomeLabel.ASYNC,
    OutcomeLabel.TOO_LARGE,
    OutcomeLabel.RESULT,
  ]);
  private constructor(private readonly members: readonly OutcomeLabel<OutcomeLabelName>[]) {}
  find(name: unknown): OutcomeLabel<OutcomeLabelName> | undefined {
    return this.members.find((member) => member.name === name);
  }
}
export class Prelude {
  constructor(private readonly limits: ExecutionLimits) {}
  source(): string {
    const { logBytes, resultBytes } = this.limits.values();
    const decide = EntryPoint.DECIDE.name;
    return `"use strict";
(() => {
  const send = globalThis.${HostBinding.LOG.name};
  const stringify = JSON.stringify;
  const parse = JSON.parse;
  const viewText = globalThis.${HostBinding.VIEW.name};
  delete globalThis.${HostBinding.LOG.name};
  delete globalThis.${HostBinding.VIEW.name};
  const format = (value) => {
    if (typeof value === "string") return value;
    try {
      const text = stringify(value);
      return text === undefined ? String(value) : text;
    } catch {
      return String(value);
    }
  };
  const log = (...values) => send(values.map(format).join(" ").slice(0, ${logBytes + 1}));
  Object.defineProperty(globalThis, "console", { value: Object.freeze({ log }) });
  Math.random = () => {
    throw new Error("Math.random is not available. Strategies must be deterministic.");
  };
  const isThenable = (value) =>
    value !== null && (typeof value === "object" || typeof value === "function") && typeof value.then === "function";
  const invoke = () => {
    if (typeof ${decide} !== "function") return "${OutcomeLabel.MISSING.name}";
    const result = ${decide}(parse(viewText));
    if (isThenable(result)) return "${OutcomeLabel.ASYNC.name}";
    const json = stringify(result);
    if (typeof json !== "string") return "${OutcomeLabel.RESULT.name}";
    if (json.length > ${resultBytes}) return "${OutcomeLabel.TOO_LARGE.name}";
    return "${OutcomeLabel.RESULT.prefix()}" + json;
  };
  Object.defineProperty(globalThis, "${HostBinding.INVOKE.name}", { value: invoke });
})();`;
  }
}
