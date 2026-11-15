import { ArrayShape, LiteralShape } from "../../core/shape/collections";
import { ExactShape } from "../../core/shape/exact";
import { NumberBounds, NumberShape } from "../../core/shape/numbers";
import { ReferenceShape } from "../../core/shape/text";
import { Moderation } from "../../core/visibility/facts";
import { ReportKinds } from "../../core/visibility/report-kind";
import { CodeShape } from "./code-shape";
import { ReviewLimit } from "./review-limit";

class ReviewEntry {
  private readonly shape = new ExactShape({
    id: new ReferenceShape(),
    kind: new LiteralShape(...ReportKinds.ALL.names()),
    targetId: new ReferenceShape(),
    accountId: new ReferenceShape(),
    reporterId: new ReferenceShape(),
    reason: new CodeShape(),
    at: new NumberShape(NumberBounds.UNSIGNED_WHOLE),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class ReviewResponse {
  private readonly shape = new ExactShape({
    reports: new ArrayShape(new ReviewEntry(), ReviewLimit.STANDARD.limit()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class TakedownResponse {
  private readonly shape = new ExactShape({
    itemId: new ReferenceShape(),
    moderation: new LiteralShape(Moderation.VISIBLE.name, Moderation.TAKEN_DOWN.name),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class RecheckResponse {
  private readonly shape = new ExactShape({
    marked: new NumberShape(NumberBounds.UNSIGNED_WHOLE),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
