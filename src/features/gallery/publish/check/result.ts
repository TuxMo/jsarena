import {
  type Decision,
  DecisionKind,
  type FaultDecision,
  type InvalidDecision,
} from "../../../../core/contracts/decision";
import { CheckFailure } from "./failure";
import { LimitDiagnostics } from "./limit-diagnostics";

export type CheckViews<Shown> = {
  readonly passed: () => Shown;
  readonly failed: (failure: CheckFailure) => Shown;
};

export abstract class CheckResult {
  abstract show<Shown>(views: CheckViews<Shown>): Shown;
}

export class Passed extends CheckResult {
  show<Shown>(views: CheckViews<Shown>): Shown {
    return views.passed();
  }
}

export class Failed extends CheckResult {
  constructor(private readonly failure: CheckFailure) {
    super();
  }

  show<Shown>(views: CheckViews<Shown>): Shown {
    return views.failed(this.failure);
  }
}

export class DecisionCheck {
  constructor(private readonly decision: Decision) {}

  result(): CheckResult {
    const { decision } = this;
    if (decision.kind === DecisionKind.ACTION.name) {
      return new Passed();
    }
    return new Failed(this.failureOf(decision));
  }

  private failureOf(decision: InvalidDecision | FaultDecision): CheckFailure {
    if (decision.kind === DecisionKind.INVALID.name) {
      return CheckFailure.INVALID_ACTION;
    }
    const { kind } = decision.diagnostic;
    return LimitDiagnostics.ALL.contains(kind)
      ? CheckFailure.OVER_LIMIT
      : CheckFailure.FAILED_TO_RUN;
  }
}
