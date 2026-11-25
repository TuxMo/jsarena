import { ByteSize } from "../limits/byte-size";
import { PageSize } from "../paging/page-size";
import { LiveItemCap } from "../publish/live-item-cap";
import { ArrayShape, LiteralShape, NullableShape, OneOfShape } from "../shape/collections";
import { ExactShape } from "../shape/exact";
import { NumberBounds, NumberShape } from "../shape/numbers";
import type { ParsedOf } from "../shape/shape";
import { StrategySourceShape, StringShape } from "../shape/text";
import { AppearanceIdentityShape } from "../storage/shapes/strategy";

class EntryFields {
  private readonly shortText = new StringShape(ByteSize.bytes(1024));
  private readonly wholeNumber = new NumberShape(NumberBounds.WHOLE);
  text() {
    return this.shortText;
  }
  whole() {
    return this.wholeNumber;
  }
  entry() {
    const text = this.shortText;
    const whole = this.wholeNumber;
    const appearance = new AppearanceIdentityShape();
    return {
      id: text,
      displayName: text,
      description: text,
      ownerHandle: text,
      appearance,
      firstPublishedAt: whole,
      revision: whole,
      rating: whole,
      ranked: new OneOfShape(new LiteralShape(true), new LiteralShape(false)),
      verifiedMatches: whole,
      verifiedWins: whole,
      forkedFrom: new NullableShape(this.fork()),
    };
  }
  own() {
    const text = this.shortText;
    const whole = this.wholeNumber;
    return {
      ...this.entry(),
      moderation: text,
      moderationReason: new NullableShape(text),
      rank: new NullableShape(whole),
    };
  }
  private fork() {
    const text = this.shortText;
    const link = new ExactShape({ itemId: text, handle: text });
    const unavailable = new ExactShape({ unavailable: new LiteralShape(true) });
    return new OneOfShape(new ExactShape({ link }), unavailable);
  }
}
export class EntryShape {
  private readonly shape = new ExactShape(new EntryFields().entry());
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class OwnItemShape {
  private readonly shape = new ExactShape(new EntryFields().own());
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export type EntryView = ParsedOf<EntryShape>;
export type OwnItemView = ParsedOf<OwnItemShape>;
export class GalleryPageResponse {
  private readonly shape = new ExactShape({
    items: new ArrayShape(new EntryShape(), PageSize.STANDARD.limit()),
    nextCursor: new NullableShape(new EntryFields().text()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class BotPageResponse {
  private readonly shape = new OneOfShape(
    new ExactShape({ ...this.fields(), source: new StrategySourceShape() }),
    new ExactShape(this.fields()),
  );
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
  private fields() {
    const owned = new OneOfShape(new LiteralShape(true), new LiteralShape(false));
    return {
      ...new EntryFields().entry(),
      language: new EntryFields().text(),
      ownedByRequester: owned,
      visibility: new EntryFields().text(),
    };
  }
}
export type BotPageView = ParsedOf<BotPageResponse>;
export class OwnItemsResponse {
  private readonly shape = new ExactShape({
    items: new ArrayShape(new OwnItemShape(), LiveItemCap.STANDARD.maximum()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class ItemResponse {
  private readonly shape = new ExactShape({ itemId: new EntryFields().text() });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class PublishResponse {
  private readonly shape = new ExactShape({
    itemId: new EntryFields().text(),
    revision: new EntryFields().whole(),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
