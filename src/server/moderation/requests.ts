import { LiteralShape } from "../../core/shape/collections";
import { ExactShape } from "../../core/shape/exact";
import { ReferenceShape } from "../../core/shape/text";
import { TakedownActions } from "../../core/visibility/moderation-state";
import { ReportReasons } from "../../core/visibility/report-reason";
import { CodeShape } from "./code-shape";
export class ReportRequest {
  private readonly shape = new ExactShape({
    kind: new CodeShape(),
    target: new ReferenceShape(),
    reason: new LiteralShape(...ReportReasons.ALL.names()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class TakedownRequest {
  private readonly shape = new ExactShape({
    itemId: new ReferenceShape(),
    action: new LiteralShape(...TakedownActions.ALL.names()),
    reason: new CodeShape(),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class RecheckRequest {
  private readonly shape = new ExactShape({ accountId: new ReferenceShape() });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
