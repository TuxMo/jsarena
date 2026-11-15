import { type Action, ActionType, Directions } from "../contracts/action";
import {
  type Decision,
  DecisionKind,
  DiagnosticKind,
  ResultProblem,
  type ResultProblemName,
} from "../contracts/decision";
import { type JsonObject, RecordShape } from "../shape/records";
import { InvalidResult } from "./fault";
export class Payload {
  private static readonly RECORD = new RecordShape();
  constructor(private readonly candidate: unknown) {}
  isRecord(): boolean {
    const record = Payload.RECORD.parse(this.candidate);
    return record.isAccepted();
  }
  hasOnly(keys: readonly string[]): boolean {
    const present = () => Object.keys(this.candidate as JsonObject);
    return this.isRecord() && present().every((key) => keys.includes(key));
  }
  at(key: string): unknown {
    return (this.candidate as JsonObject)[key];
  }
}
interface ActionShape {
  describes(payload: Payload): boolean;
  problemWith(payload: Payload): ResultProblemName | undefined;
}
class ActionKeys {
  constructor(
    private readonly type: ActionType,
    private readonly keys: readonly string[],
  ) {}
  describes(payload: Payload): boolean {
    return payload.at("type") === this.type.name;
  }
  unexpectedKeyIn(payload: Payload): ResultProblemName | undefined {
    return payload.hasOnly(this.keys) ? undefined : ResultProblem.UNEXPECTED_KEY.name;
  }
}
class MoveShape implements ActionShape {
  private static readonly KEYS = new ActionKeys(ActionType.MOVE, ["type", "direction"]);
  describes(payload: Payload): boolean {
    return MoveShape.KEYS.describes(payload);
  }
  problemWith(payload: Payload): ResultProblemName | undefined {
    const known = Directions.ALL.contains(payload.at("direction"));
    return known ? MoveShape.KEYS.unexpectedKeyIn(payload) : ResultProblem.UNKNOWN_DIRECTION.name;
  }
}
class AttackShape implements ActionShape {
  private static readonly KEYS = new ActionKeys(ActionType.ATTACK, ["type", "target"]);
  private static readonly MAX_TARGET_LENGTH = 64;
  describes(payload: Payload): boolean {
    return AttackShape.KEYS.describes(payload);
  }
  problemWith(payload: Payload): ResultProblemName | undefined {
    const valid = this.isTarget(payload.at("target"));
    return valid ? AttackShape.KEYS.unexpectedKeyIn(payload) : ResultProblem.INVALID_TARGET.name;
  }
  private isTarget(value: unknown): boolean {
    const long = typeof value === "string" && value.length > AttackShape.MAX_TARGET_LENGTH;
    return typeof value === "string" && value.length > 0 && !long;
  }
}
class WaitShape implements ActionShape {
  private static readonly KEYS = new ActionKeys(ActionType.WAIT, ["type"]);
  describes(payload: Payload): boolean {
    return WaitShape.KEYS.describes(payload);
  }
  problemWith(payload: Payload): ResultProblemName | undefined {
    return WaitShape.KEYS.unexpectedKeyIn(payload);
  }
}
export class ActionShapes {
  static readonly ALL = new ActionShapes([new MoveShape(), new AttackShape(), new WaitShape()]);
  private constructor(private readonly members: readonly ActionShape[]) {}
  problemIn(candidate: unknown): ResultProblemName | undefined {
    const payload = new Payload(candidate);
    return payload.isRecord() ? this.shapeProblem(payload) : ResultProblem.NOT_AN_OBJECT.name;
  }
  private shapeProblem(payload: Payload): ResultProblemName | undefined {
    const shape = this.members.find((member) => member.describes(payload));
    return shape === undefined ? ResultProblem.UNKNOWN_TYPE.name : shape.problemWith(payload);
  }
}
type Parsed = { readonly value?: unknown; readonly problem?: ResultProblemName };
export class DecisionReader {
  constructor(private readonly json: string | undefined) {}
  decision(): Decision {
    if (this.json === undefined) {
      return this.invalid(ResultProblem.NO_RESULT.name);
    }
    const parsed = this.parsed(this.json);
    const problem = parsed.problem ?? ActionShapes.ALL.problemIn(parsed.value);
    return problem === undefined ? this.action(parsed.value as Action) : this.invalid(problem);
  }
  private parsed(json: string): Parsed {
    try {
      return { value: JSON.parse(json) };
    } catch {
      return { problem: ResultProblem.NOT_JSON.name };
    }
  }
  private action(action: Action): Decision {
    return { kind: DecisionKind.ACTION.name, action };
  }
  private invalid(detail: ResultProblemName): Decision {
    const diagnostic = { kind: DiagnosticKind.INVALID_RESULT.name, detail };
    return new InvalidResult(diagnostic).toDecision();
  }
}
