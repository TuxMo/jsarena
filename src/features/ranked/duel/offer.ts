import type { ChallengeOffer, ReplayBody } from "../../../app/api/endpoints/challenges";
import type { Strategy } from "../../../core/contracts/strategy";
import { BotSource } from "../../../core/responses/bot-source";
import type { Played } from "./outcome";
export class Offer {
  readonly #offer: ChallengeOffer;
  constructor(offer: ChallengeOffer) {
    this.#offer = offer;
  }
  id(): string {
    return this.#offer.challengeId;
  }
  seed(): number {
    return this.#offer.seed;
  }
  opponentStrategy(): Strategy | undefined {
    const { opponent } = this.#offer;
    return BotSource.of(opponent).show<Strategy | undefined>({
      published: (source) => ({ language: opponent.language, source }),
      withheld: () => undefined,
    });
  }
  replayBody(replay: Played): ReplayBody {
    const { itemId, revision } = this.#offer.opponent;
    return { replay, challenger: this.#offer.challenger, opponent: { itemId, revision } };
  }
}
