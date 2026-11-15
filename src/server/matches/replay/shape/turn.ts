import { ByteSize } from "../../../../core/limits/byte-size";
import { ExecutionLimits } from "../../../../core/sandbox/limits";
import { ArrayShape } from "../../../../core/shape/collections";
import { ExactShape } from "../../../../core/shape/exact";
import { RecordShape } from "../../../../core/shape/records";
import { ReferenceShape, StringShape } from "../../../../core/shape/text";
import { CountShape } from "./count";

export class TurnShape {
  private static readonly MAXIMUM_EVENTS = 64;
  private static readonly LOG_LIMITS = ExecutionLimits.DEFAULT.values();
  private readonly shape = new ExactShape({
    round: new CountShape(0),
    actorId: new ReferenceShape(),
    decision: new RecordShape(),
    logs: this.logs(),
    events: new ArrayShape(new RecordShape(), TurnShape.MAXIMUM_EVENTS),
  });

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }

  private logs() {
    const { logBytes, logEntries } = TurnShape.LOG_LIMITS;
    return new ArrayShape(new StringShape(ByteSize.bytes(logBytes)), logEntries);
  }
}
