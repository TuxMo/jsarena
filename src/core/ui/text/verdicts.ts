import type { ChallengeVerdict } from "../../challenges/types";
import type { DuelVerdict } from "../../engine/match/duel";
import EN from "../locale/en.json";
import type { NameOf } from "./events";
import { Template } from "./template";

export class ChallengeVerdictText {
  constructor(private readonly verdict: ChallengeVerdict) {}

  text(): string {
    return EN.challengeReasons[this.verdict.reason];
  }
}

export class DuelVerdictText {
  constructor(
    private readonly verdict: DuelVerdict,
    private readonly names: NameOf,
  ) {}

  forSide(playerId: string): string {
    const copy = EN.duelReasons[this.verdict.reason];
    const template = this.verdict.winnerId === playerId ? copy.player : copy.other;
    return new Template(template).fill({ winner: this.winner() });
  }

  private winner(): string {
    const { winnerId } = this.verdict;
    return winnerId === undefined ? "" : this.names(winnerId);
  }
}
