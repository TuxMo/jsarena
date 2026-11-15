import { HandleLength } from "../identity/handle";
import { ByteSize } from "../limits/byte-size";
import { LiteralShape, NullableShape } from "../shape/collections";
import { ExactShape } from "../shape/exact";
import { StringShape } from "../shape/text";
import { OwnerStatuses } from "../visibility/facts";
export class StoredHandle {
  private readonly shape = new StringShape(ByteSize.bytes(HandleLength.STANDARD.maximum()));
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class ProfileResponse {
  private readonly shape = new ExactShape({
    handle: new NullableShape(new StoredHandle()),
    status: new LiteralShape(...OwnerStatuses.ALL.names()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class HandleResponse {
  private readonly shape = new ExactShape({ handle: new StoredHandle() });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class DeletionResponse {
  private readonly shape = new ExactShape({ deleted: new LiteralShape(true) });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
