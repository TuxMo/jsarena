import { ActorStatuses } from "../../../../core/contracts/state";
import { ByteSize } from "../../../../core/limits/byte-size";
import { ArrayShape, LiteralShape } from "../../../../core/shape/collections";
import { ExactShape } from "../../../../core/shape/exact";
import { IntegerShape, NumberBounds } from "../../../../core/shape/numbers";
import { ReferenceShape, StringShape } from "../../../../core/shape/text";
import { CountShape } from "./count";

export class ArenaShape {
  private static readonly MAXIMUM_ACTORS = 8;
  private static readonly MAXIMUM_BOARD_ROWS = 64;
  private static readonly MAXIMUM_ROW_BYTES = 256;
  private static readonly MAXIMUM_COORDINATE = 1_000;
  private readonly shape = new ExactShape({
    round: new CountShape(0),
    board: new ExactShape({ rows: this.rows() }),
    actors: new ArrayShape(this.actor(), ArenaShape.MAXIMUM_ACTORS),
    order: new ArrayShape(new ReferenceShape(), ArenaShape.MAXIMUM_ACTORS),
    rules: new ExactShape({
      startingHealth: new CountShape(0),
      attackDamage: new CountShape(0),
      trapDamage: new CountShape(0),
      roundCap: new CountShape(0),
    }),
  });

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }

  private rows() {
    const row = new StringShape(ByteSize.bytes(ArenaShape.MAXIMUM_ROW_BYTES));
    return new ArrayShape(row, ArenaShape.MAXIMUM_BOARD_ROWS);
  }

  private actor() {
    return new ExactShape({
      id: new ReferenceShape(),
      team: new ReferenceShape(),
      position: this.position(),
      health: new CountShape(0),
      status: new LiteralShape(...ActorStatuses.ALL.names()),
    });
  }

  private position() {
    const limit = ArenaShape.MAXIMUM_COORDINATE;
    const coordinate = new IntegerShape(NumberBounds.between(-limit, limit));
    return new ExactShape({ x: coordinate, y: coordinate });
  }
}
