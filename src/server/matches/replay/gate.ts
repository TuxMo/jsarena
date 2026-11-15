import type { LadderSides } from "../../../core/ranked/challenge";
import { ReplayRejected } from "../../../core/ranked/replay-rejected";
import type { PairAllowance } from "../pair-allowance";
import type { Bots } from "../store/bots";
import type { Challenges } from "../store/challenges";
import type { Attempt } from "./attempt";

export class Replayability {
  constructor(
    private readonly bots: Bots,
    private readonly challenges: Challenges,
  ) {}

  async assert(attempt: Attempt): Promise<void> {
    const sides = await this.sidesOf(attempt);
    try {
      attempt.assertReplayable(sides);
    } catch (error) {
      await this.expireWhenLate(attempt, error);
      throw error;
    }
  }

  private async sidesOf(attempt: Attempt): Promise<LadderSides> {
    const { challenger, opponent } = attempt.pinned();
    const challengerBot = await this.bots.get(challenger.itemId);
    const opponentBot = await this.bots.get(opponent.itemId);
    return { challenger: challengerBot.listing(), opponent: opponentBot.listing() };
  }

  private async expireWhenLate(attempt: Attempt, error: unknown): Promise<void> {
    if (error instanceof ReplayRejected && error.isExpiry()) {
      await this.challenges.expire(attempt.challengeId());
    }
  }
}

export class ReplayGate {
  constructor(
    private readonly replayability: Replayability,
    private readonly pairs: PairAllowance,
  ) {}

  async assertAcceptable(attempt: Attempt): Promise<void> {
    await this.replayability.assert(attempt);
    await this.pairs.assertWithin(attempt.pairKey(), attempt.now());
  }
}
