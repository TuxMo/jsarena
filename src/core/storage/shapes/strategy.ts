import type { AppearanceIdentity } from "../../contracts/appearance";
import type { Strategy } from "../../contracts/strategy";
import { SeedShape } from "../../random/seed";
import { ExactShape } from "../../shape/exact";
import { IntegerShape, NumberBounds } from "../../shape/numbers";
import type { ParseResult } from "../../shape/result";
import type { Shape } from "../../shape/shape";
import { LanguageShape, PatternShape, StrategySourceShape } from "../../shape/text";
import type { ForkSource } from "../../versions/draft";
export class AppearanceIdentityShape implements Shape<AppearanceIdentity> {
  private readonly shape = new ExactShape({
    seed: new SeedShape(),
    generatorVersion: new IntegerShape(NumberBounds.POSITIVE_INTEGER),
  });
  parse(candidate: unknown): ParseResult<AppearanceIdentity> {
    return this.shape.parse(candidate);
  }
}
export class StrategyShape implements Shape<Strategy> {
  private readonly shape = new ExactShape({
    language: new LanguageShape(),
    source: new StrategySourceShape(),
  });
  parse(candidate: unknown): ParseResult<Strategy> {
    return this.shape.parse(candidate);
  }
}
export class ForkSourceShape implements Shape<ForkSource> {
  private readonly shape = new ExactShape({
    itemId: new PatternShape(/^[\s\S]+$/),
    revision: new IntegerShape(NumberBounds.POSITIVE_INTEGER),
  });
  parse(candidate: unknown): ParseResult<ForkSource> {
    return this.shape.parse(candidate);
  }
}
