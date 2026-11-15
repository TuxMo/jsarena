import { RankedChallenge } from "../../../core/ranked/challenge";
import type { Sources } from "../../platform/platform";
import type { IssuedChallenge } from "../store/challenge-row";
import type { Challenges } from "../store/challenges";
import type { Parties } from "./parties";

export class ChallengeMinting {
  constructor(
    private readonly challenges: Challenges,
    private readonly sources: Sources,
  ) {}

  now(): number {
    const { clock } = this.sources;
    return clock.now();
  }

  async open(parties: Parties, now: number): Promise<IssuedChallenge> {
    const pairKey = parties.pairKey();
    const issued = { challenge: this.pin(parties, now), pairKey: pairKey.value(), createdAt: now };
    await this.challenges.open(issued);
    return issued;
  }

  private pin(parties: Parties, now: number): RankedChallenge {
    const { ids, seeds } = this.sources;
    const challenger = parties.account();
    const pinned = parties.pins();
    const seed = seeds.newSeed();
    return RankedChallenge.open({
      id: ids.newId(),
      challengerId: challenger.value(),
      seed,
      now,
      pinned,
    });
  }
}
