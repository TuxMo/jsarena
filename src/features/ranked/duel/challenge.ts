import type { AppearanceIdentity } from "../../../core/contracts/appearance";
import type { Strategy } from "../../../core/contracts/strategy";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import type { RankedApi } from "./api";
import type { RankedMatch, RankedSides } from "./match";
import { Offer } from "./offer";
import { type ChallengeOutcome, LocalResult, type Played, Recorded, Refused } from "./outcome";
export type RankedAttempt = {
  readonly ownItemId: string;
  readonly opponentItemId: string;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
};
type Report = (progress: string) => void;
type Pairing = {
  readonly attempt: RankedAttempt;
  readonly offer: Offer;
  readonly opponent: Strategy;
};
export class RankedChallenge {
  readonly #api: RankedApi;
  readonly #match: RankedMatch;
  constructor(api: RankedApi, match: RankedMatch) {
    this.#api = api;
    this.#match = match;
  }
  async play(attempt: RankedAttempt, report: Report): Promise<ChallengeOutcome> {
    report(EN.ranked.creating);
    const issued = await this.#api.challenge(attempt.ownItemId, attempt.opponentItemId);
    return issued.isDelivered()
      ? this.#pair(attempt, new Offer(issued.value()), report)
      : new Refused(issued.failure());
  }
  async #pair(attempt: RankedAttempt, offer: Offer, report: Report): Promise<ChallengeOutcome> {
    const opponent = offer.opponentStrategy();
    return opponent === undefined
      ? Refused.notPublic()
      : this.#playPaired({ attempt, offer, opponent }, report);
  }
  async #playPaired(pairing: Pairing, report: Report): Promise<ChallengeOutcome> {
    const replay = await this.#match.play(this.#sidesOf(pairing, report));
    report(EN.ranked.submitting);
    return this.#submit(replay, pairing.offer);
  }
  #sidesOf({ attempt, offer, opponent }: Pairing, report: Report): RankedSides {
    const onTurn = (turn: { readonly round: number }) =>
      report(new Template(EN.ranked.progress).fill({ round: turn.round }));
    const { strategy: own, appearance } = attempt;
    return { own, opponent, seed: offer.seed(), appearance, onTurn };
  }
  async #submit(replay: Played, offer: Offer): Promise<ChallengeOutcome> {
    const sent = await this.#api.submit(offer.id(), offer.replayBody(replay));
    return sent.isDelivered()
      ? new Recorded(replay, sent.value())
      : new LocalResult(replay, sent.failure());
  }
}
