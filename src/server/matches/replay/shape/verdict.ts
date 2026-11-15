import { DuelReasons } from "../../../../core/engine/match/duel";
import { LiteralShape, OneOfShape } from "../../../../core/shape/collections";
import { ExactShape } from "../../../../core/shape/exact";
import { ReferenceShape } from "../../../../core/shape/text";

export class VerdictShape {
  private readonly shape = new OneOfShape(
    new ExactShape({ winnerId: new ReferenceShape(), reason: this.reason() }),
    new ExactShape({ reason: this.reason() }),
  );

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }

  private reason() {
    return new LiteralShape(...DuelReasons.ALL.names());
  }
}
