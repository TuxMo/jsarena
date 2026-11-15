import { ExactShape } from "../../../core/shape/exact";
import { ReferenceShape } from "../../../core/shape/text";
export class IdParams {
  private readonly shape = new ExactShape({ id: new ReferenceShape() });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
