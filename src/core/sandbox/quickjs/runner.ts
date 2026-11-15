import type { QuickJSWASMModule } from "quickjs-emscripten-core";
import { type Decision, type DecisionResult, DiagnosticKind } from "../../contracts/decision";
import { Fault } from "../fault";
import { type ExecutionLimits, ShortenedText } from "../limits";
import { LogBook } from "../log-book";
import type { RunRequest } from "../protocol";
import type { SourceRunner } from "../worker/host";
import { GuestErrorReport } from "./guest-error";
import { GuestFile } from "./guest-files";
import { Invocation } from "./invocation";
import { HostBinding } from "./prelude";
import { GuestSession } from "./session";
import { StrategySource } from "./strategy-source";
export class GuestRunner implements SourceRunner {
  readonly #quickjs: QuickJSWASMModule;
  readonly #limits: ExecutionLimits;
  constructor(quickjs: QuickJSWASMModule, limits: ExecutionLimits) {
    this.#quickjs = quickjs;
    this.#limits = limits;
  }
  run(request: RunRequest): DecisionResult {
    const fits = new StrategySource(request.source).fitsWithin(this.#limits);
    return fits ? this.#execute(request) : this.#oversized();
  }
  #oversized(): DecisionResult {
    const { sourceBytes } = this.#limits.values();
    return Fault.of(DiagnosticKind.SOURCE_TOO_LARGE.name, String(sourceBytes)).toResult();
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
    const { guestMilliseconds } = this.#limits.values();
    session.prepare(request.view, this.#limits);
    session.startClock(guestMilliseconds);
    const loaded = session.evaluate(request.source, GuestFile.STRATEGY.name);
    return loaded.succeeded
      ? this.#invoke(session, request)
      : this.#faultFrom(loaded.error, request);
  }
  #invoke(session: GuestSession, request: RunRequest): Decision {
    const evaluation = session.evaluate(HostBinding.INVOKE.call(), GuestFile.HOST.name);
    return evaluation.succeeded
      ? new Invocation(evaluation.value).decision(this.#limits)
      : this.#faultFrom(evaluation.error, request);
  }
  #faultFrom(thrown: unknown, request: RunRequest): Decision {
    const { line, ...diagnostic } = new GuestErrorReport(thrown).diagnostic();
    const { diagnosticCharacters } = this.#limits.values();
    const detail = new ShortenedText(diagnostic.detail, diagnosticCharacters).text();
    const located = new StrategySource(request.source).contains(line) ? { line } : {};
    return new Fault({ ...diagnostic, detail, ...located }).toDecision();
  }
}
