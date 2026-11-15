import { ArrayShape, LiteralShape, OneOfShape } from "../../shape/collections";
import { ExactShape } from "../../shape/exact";
import { NumberBounds, NumberShape } from "../../shape/numbers";
import type { ParseResult } from "../../shape/result";
import type { Shape } from "../../shape/shape";
import { type Draft, DraftSchema, HistoryLimit } from "../draft";
import { AppearanceIdentityShape, ForkSourceShape, StrategyShape } from "./strategy";
export class LocalDraftShape implements Shape<Draft> {
  private readonly fields = {
    schemaVersion: new LiteralShape<number>(DraftSchema.CURRENT.version()),
    strategy: new StrategyShape(),
    appearance: new AppearanceIdentityShape(),
    updatedAt: new NumberShape(NumberBounds.between(-Number.MAX_VALUE, Number.MAX_VALUE)),
    history: new ArrayShape(new StrategyShape(), HistoryLimit.STANDARD.count()),
  };
  private readonly shape = new OneOfShape<[Draft, Draft]>(
    new ExactShape(this.fields),
    new ExactShape({ ...this.fields, forkSource: new ForkSourceShape() }),
  );
  parse(candidate: unknown): ParseResult<Draft> {
    return this.shape.parse(candidate);
  }
  stored(candidate: unknown): Draft | undefined {
    const parsed = this.parse(candidate);
    return parsed.isAccepted() ? parsed.value() : undefined;
  }
}
