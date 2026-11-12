import type { QuickJSWASMModule } from "quickjs-emscripten-core";
import {
  DECISION_KINDS,
  type Decision,
  type DecisionResult,
  DIAGNOSTIC_KINDS,
  type Diagnostic,
} from "../../contracts/decision";
import { byteLength, type ExecutionLimits, shortenDetail } from "../limits";
import { LogBook } from "../log-book";
import type { RunRequest } from "../protocol";
import type { SourceRunner } from "../worker/host";
import { diagnoseGuestError, STRATEGY_FILE } from "./guest-error";
import { invocationDecision } from "./invocation";
import { HOST_FILE, INVOCATION } from "./prelude";
import { GuestSession } from "./session";

const NEWLINE = "\n";

export class GuestRunner implements SourceRunner {
  readonly #quickjs: QuickJSWASMModule;
  readonly #limits: ExecutionLimits;

  constructor(quickjs: QuickJSWASMModule, limits: ExecutionLimits) {
    this.#quickjs = quickjs;
    this.#limits = limits;
  }

  run(request: RunRequest): DecisionResult {
    return oversized(request, this.#limits) ?? this.#execute(request);
  }

  #execute(request: RunRequest): DecisionResult {
    const logBook = new LogBook(this.#limits);
    const session = new GuestSession({ quickjs: this.#quickjs, limits: this.#limits, logBook });
    try {
      return { decision: this.#decide(session, request), logs: logBook.entries() };
    } finally {
      session.dispose();
    }
  }

  #decide(session: GuestSession, request: RunRequest): Decision {
    session.prepare(request.view, this.#limits);
    session.startClock(this.#limits.guestMilliseconds);
    const loaded = session.evaluate(request.source, STRATEGY_FILE);
    const lines = lineCount(request.source);
    return loaded.succeeded
      ? this.#invoke(session, lines)
      : faultFrom(loaded.error, this.#limits, lines);
  }

  #invoke(session: GuestSession, lines: number): Decision {
    const evaluation = session.evaluate(INVOCATION, HOST_FILE);
    return evaluation.succeeded
      ? invocationDecision(evaluation.value, this.#limits)
      : faultFrom(evaluation.error, this.#limits, lines);
  }
}

function oversized(request: RunRequest, limits: ExecutionLimits): DecisionResult | undefined {
  const tooLarge = byteLength(request.source) > limits.sourceBytes;
  const decision = fault(DIAGNOSTIC_KINDS.sourceTooLarge, String(limits.sourceBytes));
  return tooLarge ? { decision, logs: [] } : undefined;
}

function faultFrom(thrown: unknown, limits: ExecutionLimits, lines: number): Decision {
  const { line, ...diagnostic } = diagnoseGuestError(thrown);
  const detail = shortenDetail(diagnostic.detail, limits);
  const located = line !== undefined && line <= lines ? { line } : {};
  return { kind: DECISION_KINDS.fault, diagnostic: { ...diagnostic, detail, ...located } };
}

function lineCount(source: string): number {
  return source.split(NEWLINE).length;
}

function fault(kind: Diagnostic["kind"], detail: string): Decision {
  return { kind: DECISION_KINDS.fault, diagnostic: { kind, detail } };
}
