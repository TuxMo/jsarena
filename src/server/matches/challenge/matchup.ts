import type { Pinning } from "../../../core/ranked/challenge";
import { PairKey } from "../../../core/rating/pair-limit";
import type { Bot } from "../store/bot";
import type { Player } from "../store/player";

export class Matchup {
  constructor(
    private readonly own: Bot,
    private readonly opponent: Bot,
  ) {}

  pairKey(): PairKey {
    return PairKey.between(this.own.itemId(), this.opponent.itemId());
  }

  pins(): Pinning {
    return { challenger: this.own.pin(), opponent: this.opponent.pin() };
  }

  isChallengedBy(player: Player): boolean {
    return player.owns(this.own);
  }

  hasOneOwner(): boolean {
    return this.own.sharesOwnerWith(this.opponent);
  }

  ownersAreActive(): boolean {
    return this.own.isOwnerActive() && this.opponent.isOwnerActive();
  }

  arePublic(): boolean {
    return this.own.isPublic() && this.opponent.isPublic();
  }

  areListed(): boolean {
    return this.own.isListed() && this.opponent.isListed();
  }

  opponentSourceFor(player: Player) {
    return player.sourceOf(this.opponent);
  }
}
