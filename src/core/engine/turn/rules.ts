import { type Action, ActionType } from "../../contracts/action";
import { type Decision, DecisionKind } from "../../contracts/decision";
import { type ArenaEvent, EventKind } from "../../contracts/event";
import type { ActorState, ArenaState } from "../../contracts/state";
import { AttackRule, MoveRule } from "./action-rules";
import { Roster } from "./roster";
export class Turn {
  private constructor(
    private readonly state: ArenaState,
    private readonly actor: ActorState,
  ) {}
  static of(state: ArenaState, actorId: string): Turn {
    return new Turn(state, new Roster(state.actors).require(actorId));
  }
  resolve(decision: Decision): ArenaEvent[] {
    if (decision.kind === DecisionKind.ACTION.name) {
      return this.resolveAction(decision.action);
    }
    const faulted = decision.kind === DecisionKind.FAULT.name;
    const kind = faulted ? EventKind.FAULTED.name : EventKind.ACTION_INVALID.name;
    return [{ kind, actorId: this.actor.id, diagnostic: decision.diagnostic }];
  }
  private resolveAction(action: Action): ArenaEvent[] {
    if (action.type === ActionType.MOVE.name) {
      return new MoveRule(this.state, this.actor).resolve(action.direction);
    }
    if (action.type === ActionType.ATTACK.name) {
      return new AttackRule(this.state, this.actor).resolve(action.target);
    }
    return [{ kind: EventKind.WAITED.name, actorId: this.actor.id }];
  }
}
