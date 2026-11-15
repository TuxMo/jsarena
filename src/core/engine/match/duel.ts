import type { ActorState, ArenaState } from "../../contracts/state";
import { Roster } from "../turn/roster";
import type { Referee } from "./loop";
export class DuelReason<Name extends string = string> {
  static readonly LAST_STANDING = new DuelReason("last-standing");
  static readonly NO_SURVIVORS = new DuelReason("no-survivors");
  static readonly HIGHER_HEALTH = new DuelReason("higher-health");
  static readonly EQUAL_HEALTH = new DuelReason("equal-health");
  private constructor(readonly name: Name) {}
  equals(other: DuelReason): boolean {
    return this.name === other.name;
  }
}
export type DuelReasonName =
  | typeof DuelReason.LAST_STANDING.name
  | typeof DuelReason.NO_SURVIVORS.name
  | typeof DuelReason.HIGHER_HEALTH.name
  | typeof DuelReason.EQUAL_HEALTH.name;
export class DuelReasons {
  static readonly ALL = new DuelReasons([
    DuelReason.LAST_STANDING,
    DuelReason.NO_SURVIVORS,
    DuelReason.HIGHER_HEALTH,
    DuelReason.EQUAL_HEALTH,
  ]);
  private constructor(private readonly members: readonly DuelReason<DuelReasonName>[]) {}
  names(): DuelReasonName[] {
    return this.members.map((member) => member.name);
  }
}
export type DuelVerdict = {
  readonly winnerId: string | undefined;
  readonly reason: DuelReasonName;
};
export class DuelReferee implements Referee<DuelVerdict> {
  judge(state: ArenaState): DuelVerdict | undefined {
    const survivors = new Roster(state.actors).active();
    return survivors.length > 1 ? undefined : this.survivorVerdict(survivors);
  }
  conclude(state: ArenaState): DuelVerdict {
    const survivors = new Roster(state.actors).active();
    const [leader, runnerUp] = survivors.sort((first, second) => second.health - first.health);
    return leader?.health === runnerUp?.health ? this.draw() : this.healthVerdict(leader);
  }
  private survivorVerdict(survivors: readonly ActorState[]): DuelVerdict {
    const [winner] = survivors;
    return winner === undefined
      ? { winnerId: undefined, reason: DuelReason.NO_SURVIVORS.name }
      : { winnerId: winner.id, reason: DuelReason.LAST_STANDING.name };
  }
  private healthVerdict(leader: ActorState | undefined): DuelVerdict {
    return { winnerId: leader?.id, reason: DuelReason.HIGHER_HEALTH.name };
  }
  private draw(): DuelVerdict {
    return { winnerId: undefined, reason: DuelReason.EQUAL_HEALTH.name };
  }
}
