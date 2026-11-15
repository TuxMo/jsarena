import { ByteSize } from "../../core/limits/byte-size";
import { OneOfShape } from "../../core/shape/collections";
import { ExactShape } from "../../core/shape/exact";
import { NumberBounds, NumberShape } from "../../core/shape/numbers";
import { StringShape } from "../../core/shape/text";
import { ApiFailure } from "./failure";
import type { Exchange } from "./transport";

type Envelope = { readonly code: string; readonly retryAfterSeconds?: number };
export class ReplyFailure {
  private static readonly CODE = new StringShape(ByteSize.bytes(64));
  private static readonly WAIT = new NumberShape(NumberBounds.between(0, 86_400));
  private static readonly ENVELOPE = new ExactShape({
    error: new OneOfShape(
      new ExactShape({ code: ReplyFailure.CODE }),
      new ExactShape({ code: ReplyFailure.CODE, retryAfterSeconds: ReplyFailure.WAIT }),
    ),
  });
  constructor(private readonly reply: Exchange) {}
  failure(): ApiFailure {
    const parsed = ReplyFailure.ENVELOPE.parse(this.reply.payload);
    return parsed.isAccepted() ? this.named(parsed.value()) : ApiFailure.RESPONSE_INVALID;
  }
  private named(accepted: { readonly error: Envelope }): ApiFailure {
    const { code, retryAfterSeconds } = accepted.error;
    return ApiFailure.of(code, retryAfterSeconds);
  }
}
