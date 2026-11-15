import type { RankedChallenge } from "../../../core/ranked/challenge";
import type { PinnedFields } from "../../../core/ranked/pinned-revision";
import type { ChallengeDesk } from "./desk";
import type { ChallengeEntry } from "./entry";
import type { OpenRequest, Parties } from "./parties";

export type ChallengeOffer = {
  readonly challengeId: string;
  readonly seed: number;
  readonly expiresAt: number;
  readonly challenger: PinnedFields;
  readonly opponent: PinnedFields & {
    readonly language: string;
    readonly source: string | undefined;
  };
};

export class ChallengeService {
  constructor(
    private readonly entry: ChallengeEntry,
    private readonly desk: ChallengeDesk,
  ) {}

  async open(request: OpenRequest): Promise<ChallengeOffer> {
    const parties = await this.entry.admitted(request);
    const issued = await this.desk.issue(parties);
    return this.offerFor(issued.challenge, parties);
  }

  private offerFor(challenge: RankedChallenge, parties: Parties): ChallengeOffer {
    const { id, seed, expiresAt, pinned } = challenge.record();
    const { language, source } = parties.opponentSource();
    const opponent = { ...pinned.opponent, language, source };
    return { challengeId: id, seed, expiresAt, challenger: pinned.challenger, opponent };
  }
}
