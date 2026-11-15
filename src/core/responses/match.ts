import { ByteSize } from "../limits/byte-size";
import { RevisionShape } from "../publish/revision";
import { SeedShape } from "../random/seed";
import { MatchVerifications } from "../ranked/verification";
import { RatingChangeShape } from "../rating/rating-change";
import { LiteralShape, OneOfShape } from "../shape/collections";
import { ExactShape } from "../shape/exact";
import { IntegerShape, NumberBounds } from "../shape/numbers";
import { Accepted, type ParseResult } from "../shape/result";
import type { Shape } from "../shape/shape";
import { ReferenceShape, StrategySourceShape, StringShape } from "../shape/text";
export class PinnedRevisionShape {
  private readonly shape = new ExactShape({
    itemId: new ReferenceShape(),
    revision: new RevisionShape(),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class RedactableSourceShape implements Shape<string | undefined> {
  private readonly source = new StrategySourceShape();
  parse(candidate: unknown): ParseResult<string | undefined> {
    return candidate === undefined ? new Accepted(undefined) : this.source.parse(candidate);
  }
}
export class ChallengeOfferResponse {
  private readonly shape = new ExactShape({
    challengeId: new ReferenceShape(),
    seed: new SeedShape(),
    expiresAt: new IntegerShape(NumberBounds.NON_NEGATIVE_INTEGER),
    challenger: new PinnedRevisionShape(),
    opponent: new OneOfShape(
      new ExactShape({ ...this.opponent(), source: new RedactableSourceShape() }),
      new ExactShape(this.opponent()),
    ),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
  private opponent() {
    return {
      itemId: new ReferenceShape(),
      revision: new RevisionShape(),
      language: new StringShape(ByteSize.bytes(32)),
    };
  }
}
export class MatchResultResponse {
  private readonly shape = new ExactShape({
    matchId: new ReferenceShape(),
    verification: new LiteralShape(...MatchVerifications.ALL.names()),
    winner: new StringShape(ByteSize.bytes(16)),
    engineVersion: new IntegerShape(NumberBounds.POSITIVE_INTEGER),
    challengerDelta: new RatingChangeShape(),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
