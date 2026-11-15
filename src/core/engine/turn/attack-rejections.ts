import { RejectionReason, type RejectionReasonName } from "../../contracts/event";
import { type ActorState, ActorStatus } from "../../contracts/state";
import { Position } from "../space/position";

interface AttackRejection {
  reasonFor(attacker: ActorState, target: ActorState): RejectionReasonName | undefined;
}
class SelfAttack implements AttackRejection {
  reasonFor(attacker: ActorState, target: ActorState): RejectionReasonName | undefined {
    return target.id === attacker.id ? RejectionReason.SELF.name : undefined;
  }
}
class DefeatedTarget implements AttackRejection {
  reasonFor(_attacker: ActorState, target: ActorState): RejectionReasonName | undefined {
    return target.status === ActorStatus.ACTIVE.name ? undefined : RejectionReason.DEFEATED.name;
  }
}
class AllyTarget implements AttackRejection {
  reasonFor(attacker: ActorState, target: ActorState): RejectionReasonName | undefined {
    return target.team === attacker.team ? RejectionReason.ALLY.name : undefined;
  }
}
class DistantTarget implements AttackRejection {
  reasonFor(attacker: ActorState, target: ActorState): RejectionReasonName | undefined {
    const gap = Position.of(attacker.position).distanceTo(Position.of(target.position));
    return gap === 1 ? undefined : RejectionReason.NOT_ADJACENT.name;
  }
}
export class AttackRejections {
  static readonly ORDERED = new AttackRejections([
    new SelfAttack(),
    new DefeatedTarget(),
    new AllyTarget(),
    new DistantTarget(),
  ]);
  private constructor(private readonly members: readonly AttackRejection[]) {}
  reasonFor(attacker: ActorState, target: ActorState): RejectionReasonName | undefined {
    const reasons = this.members.map((member) => member.reasonFor(attacker, target));
    return reasons.find((reason) => reason !== undefined);
  }
}
