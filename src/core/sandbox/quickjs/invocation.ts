import { type Decision, DiagnosticKind } from "../../contracts/decision";
import { DecisionReader } from "../decision-reader";
import { Fault, InvalidResult } from "../fault";
import type { ExecutionLimits } from "../limits";
import { EntryPoint } from "../protocol";
import { OutcomeLabel, type OutcomeLabelName, OutcomeLabels } from "./prelude";
export type InvocationOutcome = { readonly outcome: OutcomeLabelName; readonly json?: string };
interface Outcome {
  readonly label: OutcomeLabel;
  decision(invocation: InvocationOutcome, limits: ExecutionLimits): Decision;
}
class MissingEntry implements Outcome {
  readonly label = OutcomeLabel.MISSING;
  decision(): Decision {
    return Fault.of(DiagnosticKind.MISSING_ENTRY.name, EntryPoint.DECIDE.name).toDecision();
  }
}
class AsyncResult implements Outcome {
  readonly label = OutcomeLabel.ASYNC;
  decision(): Decision {
    const detail = EntryPoint.DECIDE.name;
    return new InvalidResult({ kind: DiagnosticKind.UNSUPPORTED_RESULT.name, detail }).toDecision();
  }
}
class OversizedResult implements Outcome {
  readonly label = OutcomeLabel.TOO_LARGE;
  decision(_invocation: InvocationOutcome, limits: ExecutionLimits): Decision {
    const { resultBytes } = limits.values();
    const detail = String(resultBytes);
    return new InvalidResult({ kind: DiagnosticKind.RESULT_TOO_LARGE.name, detail }).toDecision();
  }
}
class ReturnedResult implements Outcome {
  readonly label = OutcomeLabel.RESULT;
  decision(invocation: InvocationOutcome): Decision {
    return new DecisionReader(invocation.json).decision();
  }
}
class Outcomes {
  static readonly ALL = new Outcomes([
    new MissingEntry(),
    new AsyncResult(),
    new OversizedResult(),
    new ReturnedResult(),
  ]);
  private constructor(private readonly members: readonly Outcome[]) {}
  decisionFor(invocation: InvocationOutcome, limits: ExecutionLimits): Decision {
    const [outcome] = this.members.filter(({ label }) => label.name === invocation.outcome);
    return (outcome as Outcome).decision(invocation, limits);
  }
}
export class Invocation {
  constructor(private readonly value: unknown) {}
  outcome(): InvocationOutcome | undefined {
    const prefix = OutcomeLabel.RESULT.prefix();
    if (typeof this.value === "string" && this.value.startsWith(prefix)) {
      return { outcome: OutcomeLabel.RESULT.name, json: this.value.slice(prefix.length) };
    }
    const label = OutcomeLabels.ALL.find(this.value);
    return label === undefined ? undefined : { outcome: label.name };
  }
  decision(limits: ExecutionLimits): Decision {
    const invocation = this.outcome();
    return invocation === undefined
      ? Fault.of(DiagnosticKind.INVALID_RESPONSE.name, EntryPoint.DECIDE.name).toDecision()
      : Outcomes.ALL.decisionFor(invocation, limits);
  }
}
