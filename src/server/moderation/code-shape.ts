import { ByteSize } from "../../core/limits/byte-size";
import { StringShape } from "../../core/shape/text";
export class CodeShape {
  private static readonly BYTES = 32;
  private readonly shape = new StringShape(ByteSize.bytes(CodeShape.BYTES));
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
