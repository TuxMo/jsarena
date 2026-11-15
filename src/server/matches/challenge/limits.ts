import type { RateEvents } from "../../rate/events";
import { RatePolicy } from "../../rate/policy";
import type { PairAllowance } from "../pair-allowance";
import type { Parties } from "./parties";

export class ChallengeLimits {
  constructor(
    private readonly rates: RateEvents,
    private readonly pairs: PairAllowance,
  ) {}

  async assertWithin(parties: Parties, now: number): Promise<void> {
    await this.rates.assertWithin(parties.account(), RatePolicy.CHALLENGE, now);
    await this.pairs.assertWithin(parties.pairKey(), now);
  }
}
