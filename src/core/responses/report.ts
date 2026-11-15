import { ExactShape } from "../shape/exact";
import { ReferenceShape } from "../shape/text";
export class ReportResponse {
  private readonly shape = new ExactShape({ reportId: new ReferenceShape() });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
