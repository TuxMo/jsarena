import { ReplayProblem } from "../problems/code";
import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";
import { ReplayRejected } from "./replay-rejected";

export class ChallengeLabel<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly OPEN = new ChallengeLabel("open");
  static readonly ACCEPTED = new ChallengeLabel("accepted");
  static readonly EXPIRED = new ChallengeLabel("expired");
}
export type ChallengeLabelName =
  | typeof ChallengeLabel.OPEN.name
  | typeof ChallengeLabel.ACCEPTED.name
  | typeof ChallengeLabel.EXPIRED.name;
export class ChallengeLabels extends Vocabulary<ChallengeLabel<ChallengeLabelName>> {
  static readonly ALL = new ChallengeLabels([
    ChallengeLabel.OPEN,
    ChallengeLabel.ACCEPTED,
    ChallengeLabel.EXPIRED,
  ]);
}
export abstract class ChallengeStatus {
  abstract label(): ChallengeLabelName;
  abstract assertOpen(): void;

  accept(): ChallengeStatus {
    return this;
  }

  expire(): ChallengeStatus {
    return this;
  }
}

class Open extends ChallengeStatus {
  label(): ChallengeLabelName {
    return ChallengeLabel.OPEN.name;
  }

  assertOpen(): void {}

  override accept(): ChallengeStatus {
    return new Accepted();
  }

  override expire(): ChallengeStatus {
    return new Expired();
  }
}

class Accepted extends ChallengeStatus {
  label(): ChallengeLabelName {
    return ChallengeLabel.ACCEPTED.name;
  }

  assertOpen(): void {
    throw new ReplayRejected(ReplayProblem.SEED_USED);
  }
}

class Expired extends ChallengeStatus {
  label(): ChallengeLabelName {
    return ChallengeLabel.EXPIRED.name;
  }

  assertOpen(): void {
    throw new ReplayRejected(ReplayProblem.EXPIRED);
  }
}

export class StoredChallengeStatus {
  private static readonly UNKNOWN_MESSAGE = "Stored challenge label is not known.";
  constructor(private readonly label: ChallengeLabelName) {}
  status(): ChallengeStatus {
    const candidates = [new Open(), new Accepted(), new Expired()];
    const match = candidates.find((status) => status.label() === this.label);
    if (match === undefined) {
      throw new RangeError(StoredChallengeStatus.UNKNOWN_MESSAGE);
    }
    return match;
  }
}
