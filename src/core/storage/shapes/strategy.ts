import { Palettes } from "../../appearance/palette";
import { Accessory, EyeStyle, MouthStyle } from "../../appearance/parts";
import { Silhouettes } from "../../appearance/silhouette";
import type { AppearanceIdentity } from "../../contracts/appearance";
import type { Strategy } from "../../contracts/strategy";
import { SeedShape } from "../../random/seed";
import { LiteralShape } from "../../shape/collections";
import { ExactShape } from "../../shape/exact";
import { IntegerShape, NumberBounds } from "../../shape/numbers";
import { type ParseResult, Rejected } from "../../shape/result";
import type { Shape } from "../../shape/shape";
import { LanguageShape, PatternShape, StrategySourceShape } from "../../shape/text";
import type { ForkSource } from "../../versions/draft";
export class AppearanceIdentityShape implements Shape<AppearanceIdentity> {
  private readonly silhouettes = Silhouettes.ALL;
  private readonly shape = new ExactShape({
    seed: new SeedShape(),
    generatorVersion: new IntegerShape(NumberBounds.POSITIVE_INTEGER),
    recipe: new ExactShape({
      silhouette: new LiteralShape(...Silhouettes.ALL.names()),
      paletteId: new LiteralShape(...Palettes.ALL.names()),
      eyes: new LiteralShape(EyeStyle.ROUND.name, EyeStyle.TALL.name, EyeStyle.HOLLOW.name),
      mouth: new LiteralShape(MouthStyle.GRIN.name, MouthStyle.FANGS.name, MouthStyle.TEETH.name),
      accessory: new LiteralShape(
        Accessory.NONE.name,
        Accessory.HAT.name,
        Accessory.BOW.name,
        Accessory.HORNS.name,
        Accessory.STITCHES.name,
      ),
    }),
  });
  parse(candidate: unknown): ParseResult<AppearanceIdentity> {
    const parsed = this.shape.parse(candidate);
    if (!parsed.isAccepted()) {
      return parsed;
    }
    const identity = parsed.value();
    return this.silhouettes.accepts(identity.recipe) ? parsed : Rejected.INVALID;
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
