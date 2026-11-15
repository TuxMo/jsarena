import { Duration } from "../limits/duration";
import { ReplayProblem } from "../problems/code";
import type { Listing } from "../visibility/listing";
import {
  ChallengeLabel,
  type ChallengeLabelName,
  type ChallengeStatus,
  StoredChallengeStatus,
} from "./challenge-status";
import type { PinnedFields, PinnedRevision } from "./pinned-revision";
import { ReplayRejected } from "./replay-rejected";

export type Pinning = {
  readonly challenger: PinnedRevision;
  readonly opponent: PinnedRevision;
};

export type ChallengeTerms = {
  readonly id: string;
  readonly challengerId: string;
  readonly seed: number;
  readonly expiresAt: number;
  readonly pinned: Pinning;
};

export type ChallengeRecord = Omit<ChallengeTerms, "pinned"> & {
  readonly state: ChallengeLabelName;
  readonly pinned: { readonly challenger: PinnedFields; readonly opponent: PinnedFields };
};
export type ChallengeRequest = Omit<ChallengeTerms, "expiresAt"> & { readonly now: number };

export type ReplaySubmission = {
  readonly callerId: string;
  readonly seed: number;
  readonly pinned: Pinning;
  readonly now: number;
};

export type LadderSides = { readonly challenger: Listing; readonly opponent: Listing };

class ReplayChecks {
  constructor(private readonly terms: ChallengeTerms) {}

  assertIssuedFor({ callerId, seed }: ReplaySubmission): void {
    const issued = this.terms.challengerId === callerId && this.terms.seed === seed;
    if (!issued) {
      throw new ReplayRejected(ReplayProblem.SEED_INVALID);
    }
  }

  assertPinned(named: Pinning): void {
    const { challenger, opponent } = this.terms.pinned;
    if (!challenger.equals(named.challenger) || !opponent.equals(named.opponent)) {
      throw new ReplayRejected(ReplayProblem.MISMATCH);
    }
  }

  assertCurrent(sides: LadderSides): void {
    const pinned = this.terms.pinned;
    const { challenger, opponent } = pinned;
    if (!challenger.isCurrentIn(sides.challenger) || !opponent.isCurrentIn(sides.opponent)) {
      throw new ReplayRejected(ReplayProblem.SUPERSEDED);
    }
  }
}

export class RankedChallenge {
  private static readonly WINDOW = Duration.minutes(10);

  constructor(
    private readonly terms: ChallengeTerms,
    private readonly status: ChallengeStatus,
  ) {}

  static open(request: ChallengeRequest): RankedChallenge {
    const { now, ...issued } = request;
    const terms = { ...issued, expiresAt: now + RankedChallenge.WINDOW.milliseconds() };
    const open = new StoredChallengeStatus(ChallengeLabel.OPEN.name).status();
    return new RankedChallenge(terms, open);
  }

  record(): ChallengeRecord {
    const { pinned, ...issued } = this.terms;
    const { challenger, opponent } = pinned;
    const sides = { challenger: challenger.record(), opponent: opponent.record() };
    return { ...issued, state: this.status.label(), pinned: sides };
  }
  accept(): RankedChallenge {
    return new RankedChallenge(this.terms, this.status.accept());
  }

  settle(now: number): RankedChallenge {
    const expired = now >= this.terms.expiresAt;
    return expired ? new RankedChallenge(this.terms, this.status.expire()) : this;
  }

  assertOpen(): void {
    this.status.assertOpen();
  }

  assertReplayable(submission: ReplaySubmission, sides: LadderSides): void {
    const checks = new ReplayChecks(this.terms);
    checks.assertIssuedFor(submission);
    this.settle(submission.now).assertOpen();
    checks.assertPinned(submission.pinned);
    checks.assertCurrent(sides);
  }
}
