import { ByteSize } from "../limits/byte-size";
import { PageSize } from "../paging/page-size";
import { LiveItemCap } from "../publish/live-item-cap";
import { RatingShape } from "../rating/rating";
import { ArrayShape, NullableShape } from "../shape/collections";
import { ExactShape } from "../shape/exact";
import { NumberBounds, NumberShape } from "../shape/numbers";
import { StringShape } from "../shape/text";
export class LeaderboardResponse {
  private readonly text = new StringShape(ByteSize.bytes(128));
  private readonly shape = new ExactShape({
    entries: new ArrayShape(this.entry(), PageSize.STANDARD.limit()),
    nextCursor: new NullableShape(this.text),
    mine: new ArrayShape(this.own(), LiveItemCap.STANDARD.maximum()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
  private entry() {
    return new ExactShape({ displayName: this.text, handle: this.text, rating: new RatingShape() });
  }
  private own() {
    const rank = new NumberShape(NumberBounds.POSITIVE_INTEGER);
    return new ExactShape({ displayName: this.text, rating: new RatingShape(), rank });
  }
}
