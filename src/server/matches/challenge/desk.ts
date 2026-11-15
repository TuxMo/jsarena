import type { IssuedChallenge } from "../store/challenge-row";
import type { ChallengeLimits } from "./limits";
import type { ChallengeMinting } from "./minting";
import type { Parties } from "./parties";

export class ChallengeDesk {
  constructor(
    private readonly limits: ChallengeLimits,
    private readonly minting: ChallengeMinting,
  ) {}

  async issue(parties: Parties): Promise<IssuedChallenge> {
    const now = this.minting.now();
    await this.limits.assertWithin(parties, now);
    return this.minting.open(parties, now);
  }
}
