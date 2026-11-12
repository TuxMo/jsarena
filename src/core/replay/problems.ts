import {
  DECISION_KINDS,
  type Diagnostic,
  type FaultDecision,
  type InvalidDecision,
} from "../contracts/decision";
import type { TurnRecord } from "../contracts/turn";
import type { Replay } from "./record";

type ProblemTurn = TurnRecord & { readonly decision: InvalidDecision | FaultDecision };

export function firstProblem(replay: Replay<unknown>, actorId: string): Diagnostic | undefined {
  const actorTurns = replay.turns.filter((turn) => turn.actorId === actorId);
  return actorTurns.find(isProblem)?.decision.diagnostic;
}

function isProblem(turn: TurnRecord): turn is ProblemTurn {
  return turn.decision.kind !== DECISION_KINDS.action;
}
