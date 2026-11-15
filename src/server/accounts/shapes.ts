import { ByteSize } from "../../core/limits/byte-size";
import type { ProfileResponse } from "../../core/responses/account";
import { ExactShape } from "../../core/shape/exact";
import type { ParseResult } from "../../core/shape/result";
import type { ParsedOf, Shape } from "../../core/shape/shape";
import { StringShape } from "../../core/shape/text";

export type AccountProfile = ParsedOf<ProfileResponse>;

export class HandleRequest implements Shape<{ readonly handle: string }> {
  private static readonly MAXIMUM_BYTES = 256;
  private readonly shape = new ExactShape({
    handle: new StringShape(ByteSize.bytes(HandleRequest.MAXIMUM_BYTES)),
  });

  parse(candidate: unknown): ParseResult<{ readonly handle: string }> {
    return this.shape.parse(candidate);
  }
}
