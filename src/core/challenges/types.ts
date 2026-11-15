import type { Coordinates } from "../contracts/state";
import type { LanguageId } from "../contracts/strategy";

export class ObjectiveKind<Name extends string = string> {
  static readonly REACH_EXIT = new ObjectiveKind("reach-exit");
  static readonly STAY_RESPONSIVE = new ObjectiveKind("stay-responsive");
  static readonly DEFEAT_TARGETS = new ObjectiveKind("defeat-targets");
  private constructor(readonly name: Name) {}
  describes(objective: Objective): boolean {
    return objective.kind === this.name;
  }
}
export type Objective =
  | { readonly kind: typeof ObjectiveKind.REACH_EXIT.name }
  | { readonly kind: typeof ObjectiveKind.STAY_RESPONSIVE.name }
  | {
      readonly kind: typeof ObjectiveKind.DEFEAT_TARGETS.name;
      readonly targetIds: readonly string[];
    };
export class ChallengeReason<Name extends string = string> {
  static readonly REACHED_EXIT = new ChallengeReason("reached-exit");
  static readonly STEPPED_ON_TRAP = new ChallengeReason("stepped-on-trap");
  static readonly FAULTED = new ChallengeReason("faulted");
  static readonly OUT_OF_ROUNDS = new ChallengeReason("out-of-rounds");
  static readonly STAYED_RESPONSIVE = new ChallengeReason("stayed-responsive");
  static readonly TARGETS_DEFEATED = new ChallengeReason("targets-defeated");
  static readonly ATTACK_REJECTED = new ChallengeReason("attack-rejected");
  static readonly TARGETS_REMAINING = new ChallengeReason("targets-remaining");
  static readonly HELD_BACK = new ChallengeReason("held-back");
  static readonly HERO_DEFEATED = new ChallengeReason("hero-defeated");
  static readonly ATTACKED_BYSTANDER = new ChallengeReason("attacked-bystander");
  private constructor(readonly name: Name) {}
  passed(): ChallengeVerdict {
    return { passed: true, reason: this.name as ChallengeReasonName };
  }
  failed(): ChallengeVerdict {
    return { passed: false, reason: this.name as ChallengeReasonName };
  }
  passedIf(condition: boolean): ChallengeVerdict | undefined {
    return condition ? this.passed() : undefined;
  }
  failedIf(condition: boolean): ChallengeVerdict | undefined {
    return condition ? this.failed() : undefined;
  }
}
export type ChallengeReasonName =
  | typeof ChallengeReason.REACHED_EXIT.name
  | typeof ChallengeReason.STEPPED_ON_TRAP.name
  | typeof ChallengeReason.FAULTED.name
  | typeof ChallengeReason.OUT_OF_ROUNDS.name
  | typeof ChallengeReason.STAYED_RESPONSIVE.name
  | typeof ChallengeReason.TARGETS_DEFEATED.name
  | typeof ChallengeReason.ATTACK_REJECTED.name
  | typeof ChallengeReason.TARGETS_REMAINING.name
  | typeof ChallengeReason.HELD_BACK.name
  | typeof ChallengeReason.HERO_DEFEATED.name
  | typeof ChallengeReason.ATTACKED_BYSTANDER.name;
export type ChallengeVerdict = { readonly passed: boolean; readonly reason: ChallengeReasonName };
export type Dummy = {
  readonly id: string;
  readonly name: string;
  readonly position: Coordinates;
  readonly health: number;
  readonly appearanceSeed: number;
};

export type ChallengeFixture = {
  readonly id: string;
  readonly title: string;
  readonly board: readonly string[];
  readonly hero: Coordinates;
  readonly dummies: readonly Dummy[];
  readonly objective: Objective;
  readonly roundCap: number;
};

export type LessonVariant = {
  readonly language: LanguageId;
  readonly briefing: string;
  readonly starter: string;
  readonly solution: string;
  readonly hints: readonly [string, string, string];
  readonly explanation: string;
};
export type Challenge = {
  readonly id: string;
  readonly version: number;
  readonly title: string;
  readonly concept: string;
  readonly goal: string;
  readonly variants: readonly [LessonVariant, ...LessonVariant[]];
  readonly fixtures: readonly [ChallengeFixture, ...ChallengeFixture[]];
};
