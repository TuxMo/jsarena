import type { MatchVerificationName } from "../../../core/ranked/verification";

export type MatchResult = {
  readonly matchId: string;
  readonly verification: MatchVerificationName;
  readonly winner: string;
  readonly engineVersion: number;
  readonly challengerDelta: number;
};
