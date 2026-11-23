import { ByteSize } from "../../../../core/limits/byte-size";
import { CombatantRoles } from "../../../../core/replay/record";
import { LiteralShape, OneOfShape } from "../../../../core/shape/collections";
import { ExactShape } from "../../../../core/shape/exact";
import { ReferenceShape, StringShape } from "../../../../core/shape/text";
import { AppearanceIdentityShape } from "../../../../core/storage/shapes/strategy";

export class CombatantShape {
  private static readonly LABEL_BYTES = 128;
  private readonly shape = new OneOfShape(
    new ExactShape({ ...this.base(), language: this.label(), name: this.label() }),
    new ExactShape({ ...this.base(), language: this.label() }),
    new ExactShape({ ...this.base(), name: this.label() }),
    new ExactShape(this.base()),
  );

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }

  private label() {
    return new StringShape(ByteSize.bytes(CombatantShape.LABEL_BYTES));
  }

  private base() {
    return {
      actorId: new ReferenceShape(),
      role: new LiteralShape(...CombatantRoles.ALL.names()),
      appearance: new AppearanceIdentityShape(),
    };
  }
}
