import { EventKind } from "../contracts/event";
import { type ActorState, ActorStatus, type ArenaState, CellKind } from "../contracts/state";
import type { TurnRecord } from "../contracts/turn";
import type { Referee } from "../engine/match/loop";
import { Board } from "../engine/space/board";
import { Roster } from "../engine/turn/roster";
import { ChallengeReason, type ChallengeVerdict, type Objective, ObjectiveKind } from "./types";

type ObjectiveRules = Referee<ChallengeVerdict>;
export class Hero {
  static readonly ACTOR = new Hero("hero");
  private constructor(readonly id: string) {}
  owns(actorId: string): boolean {
    return this.id === actorId;
  }
}
class ArenaWatch {
  constructor(private readonly state: ArenaState) {}
  isFaulted(): boolean {
    return this.heroStatus() === ActorStatus.FAULTED.name;
  }
  isHeroDefeated(): boolean {
    return this.heroStatus() === ActorStatus.DEFEATED.name;
  }
  isHeroOnExit(): boolean {
    const { position } = this.hero();
    return new Board(this.state.board).cellAt(position) === CellKind.EXIT.name;
  }
  allDefeated(targetIds: readonly string[]): boolean {
    const defeated = (id: string) => this.actor(id).status === ActorStatus.DEFEATED.name;
    return targetIds.length > 0 && targetIds.every(defeated);
  }
  private heroStatus(): string {
    return this.hero().status;
  }
  private hero(): ActorState {
    return this.actor(Hero.ACTOR.id);
  }
  private actor(actorId: string): ActorState {
    return new Roster(this.state.actors).require(actorId);
  }
}
class TurnWatch {
  constructor(private readonly turn: TurnRecord) {}
  sprungTrap(): boolean {
    return this.heroEvents(EventKind.TRAP_TRIGGERED.name);
  }
  hadAttackRejected(): boolean {
    return this.heroEvents(EventKind.ATTACK_REJECTED.name);
  }
  struckOutside(targetIds: readonly string[]): boolean {
    const { events } = this.turn;
    return events.some(
      (event) =>
        event.kind === EventKind.ATTACKED.name &&
        Hero.ACTOR.owns(event.actorId) &&
        !targetIds.includes(event.targetId),
    );
  }
  private heroEvents(kind: string): boolean {
    const { events } = this.turn;
    return events.some((event) => event.kind === kind && Hero.ACTOR.owns(event.actorId));
  }
}
class ReachExit implements ObjectiveRules {
  judge(state: ArenaState, turn: TurnRecord): ChallengeVerdict | undefined {
    const arena = new ArenaWatch(state);
    return (
      ChallengeReason.FAULTED.failedIf(arena.isFaulted()) ??
      ChallengeReason.STEPPED_ON_TRAP.failedIf(new TurnWatch(turn).sprungTrap()) ??
      ChallengeReason.REACHED_EXIT.passedIf(arena.isHeroOnExit())
    );
  }
  conclude(): ChallengeVerdict {
    return ChallengeReason.OUT_OF_ROUNDS.failed();
  }
}
class StayResponsive implements ObjectiveRules {
  judge(state: ArenaState): ChallengeVerdict | undefined {
    const arena = new ArenaWatch(state);
    return (
      ChallengeReason.FAULTED.failedIf(arena.isFaulted()) ??
      ChallengeReason.HERO_DEFEATED.failedIf(arena.isHeroDefeated())
    );
  }
  conclude(): ChallengeVerdict {
    return ChallengeReason.STAYED_RESPONSIVE.passed();
  }
}
class DefeatTargets implements ObjectiveRules {
  constructor(private readonly targetIds: readonly string[]) {}
  judge(state: ArenaState, turn: TurnRecord): ChallengeVerdict | undefined {
    const arena = new ArenaWatch(state);
    const events = new TurnWatch(turn);
    return (
      ChallengeReason.FAULTED.failedIf(arena.isFaulted()) ??
      ChallengeReason.ATTACK_REJECTED.failedIf(events.hadAttackRejected()) ??
      ChallengeReason.ATTACKED_BYSTANDER.failedIf(events.struckOutside(this.targetIds)) ??
      ChallengeReason.TARGETS_DEFEATED.passedIf(arena.allDefeated(this.targetIds))
    );
  }
  conclude(): ChallengeVerdict {
    return this.targetIds.length === 0
      ? ChallengeReason.HELD_BACK.passed()
      : ChallengeReason.TARGETS_REMAINING.failed();
  }
}
interface Ruling {
  handles(objective: Objective): boolean;
  referee(objective: Objective): ObjectiveRules;
}
class ReachExitRuling implements Ruling {
  handles(objective: Objective): boolean {
    return ObjectiveKind.REACH_EXIT.describes(objective);
  }
  referee(): ObjectiveRules {
    return new ReachExit();
  }
}
class StayResponsiveRuling implements Ruling {
  handles(objective: Objective): boolean {
    return ObjectiveKind.STAY_RESPONSIVE.describes(objective);
  }
  referee(): ObjectiveRules {
    return new StayResponsive();
  }
}
class DefeatTargetsRuling implements Ruling {
  handles(objective: Objective): boolean {
    return ObjectiveKind.DEFEAT_TARGETS.describes(objective);
  }
  referee(objective: Objective): ObjectiveRules {
    const { targetIds } = objective as Extract<Objective, { targetIds: unknown }>;
    return new DefeatTargets(targetIds);
  }
}
export class ObjectiveReferees {
  static readonly ALL = new ObjectiveReferees([
    new ReachExitRuling(),
    new StayResponsiveRuling(),
    new DefeatTargetsRuling(),
  ]);
  private constructor(private readonly rulings: readonly Ruling[]) {}
  refereeFor(objective: Objective): ObjectiveRules {
    const [ruling] = this.rulings.filter((candidate) => candidate.handles(objective));
    return (ruling as Ruling).referee(objective);
  }
}
