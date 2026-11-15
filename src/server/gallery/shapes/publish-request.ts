import { Language } from "../../../core/contracts/strategy";
import { DisplayNameLength } from "../../../core/identity/display-name";
import { ByteSize } from "../../../core/limits/byte-size";
import { RevisionShape } from "../../../core/publish/revision";
import { SeedShape } from "../../../core/random/seed";
import { LiteralShape, NullableShape } from "../../../core/shape/collections";
import { ExactShape } from "../../../core/shape/exact";
import { NumberBounds, NumberShape } from "../../../core/shape/numbers";
import type { ParsedOf } from "../../../core/shape/shape";
import { ReferenceShape, StrategySourceShape, StringShape } from "../../../core/shape/text";
export class AppearanceShape {
  private static readonly GENERATOR_VERSION_LIMIT = 1_000_000;
  private readonly shape = new ExactShape({
    seed: new SeedShape(),
    generatorVersion: new NumberShape(
      NumberBounds.between(0, AppearanceShape.GENERATOR_VERSION_LIMIT),
    ),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
class ContentFields {
  private static readonly VISIBILITY_BYTES = 16;
  private readonly declared = {
    displayName: new StringShape(ByteSize.bytes(DisplayNameLength.STANDARD.bytes())),
    appearance: new AppearanceShape(),
    visibility: new StringShape(ByteSize.bytes(ContentFields.VISIBILITY_BYTES)),
  };
  fields() {
    return this.declared;
  }
}
export class PublishRequest {
  private readonly shape = new ExactShape({
    versionId: new ReferenceShape(),
    language: new LiteralShape(Language.JAVASCRIPT.name),
    source: new StrategySourceShape(),
    ...new ContentFields().fields(),
    forkSource: new NullableShape(
      new ExactShape({ itemId: new ReferenceShape(), revision: new RevisionShape() }),
    ),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class EditRequest {
  private readonly shape = new ExactShape(new ContentFields().fields());
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export type PublishBody = ParsedOf<PublishRequest>;
export type EditBody = ParsedOf<EditRequest>;
export type Appearance = ParsedOf<AppearanceShape>;
