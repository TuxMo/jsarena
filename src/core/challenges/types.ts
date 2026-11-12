import type { Coordinates } from "../contracts/state";
import type { LanguageId } from "../contracts/strategy";

export const OBJECTIVE_KINDS = {
  reachExit: "reach-exit",
  stayResponsive: "stay-responsive",
  defeatTargets: "defeat-targets",
} as const;
export type Objective =
  | { readonly kind: typeof OBJECTIVE_KINDS.reachExit }
  | { readonly kind: typeof OBJECTIVE_KINDS.stayResponsive }
  | { readonly kind: typeof OBJECTIVE_KINDS.defeatTargets; readonly targetIds: readonly string[] };

export const CHALLENGE_REASONS = {
  reachedExit: "reached-exit",
  steppedOnTrap: "stepped-on-trap",
  faulted: "faulted",
  outOfRounds: "out-of-rounds",
  stayedResponsive: "stayed-responsive",
  targetsDefeated: "targets-defeated",
  attackRejected: "attack-rejected",
  targetsRemaining: "targets-remaining",
  heldBack: "held-back",
  heroDefeated: "hero-defeated",
  attackedBystander: "attacked-bystander",
} as const;

export type ChallengeReason = (typeof CHALLENGE_REASONS)[keyof typeof CHALLENGE_REASONS];

export type ChallengeVerdict = { readonly passed: boolean; readonly reason: ChallengeReason };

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
