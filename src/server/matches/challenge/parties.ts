import type { AccountId } from "../../../core/identity/account-id";
import type { Pinning } from "../../../core/ranked/challenge";
import type { PairKey } from "../../../core/rating/pair-limit";
import type { Bots } from "../store/bots";
import type { Player } from "../store/player";
import type { Players } from "../store/players";
import { ProposedChallenge } from "./admission";
import { Matchup } from "./matchup";

export type OpenRequest = {
  readonly callerId: AccountId;
  readonly ownItemId: string;
  readonly opponentItemId: string;
};

export class Parties {
  constructor(
    private readonly player: Player,
    private readonly matchup: Matchup,
  ) {}

  assertAdmitted(): void {
    new ProposedChallenge(this.player, this.matchup).assertAdmitted();
  }

  account(): AccountId {
    return this.player.account();
  }

  pairKey(): PairKey {
    return this.matchup.pairKey();
  }

  pins(): Pinning {
    return this.matchup.pins();
  }

  opponentSource() {
    return this.matchup.opponentSourceFor(this.player);
  }
}

export class ChallengeParties {
  constructor(
    private readonly players: Players,
    private readonly bots: Bots,
  ) {}

  async load(request: OpenRequest): Promise<Parties> {
    const player = await this.players.find(request.callerId);
    const own = await this.bots.get(request.ownItemId);
    const opponent = await this.bots.get(request.opponentItemId);
    return new Parties(player, new Matchup(own, opponent));
  }
}
