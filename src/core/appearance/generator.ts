import type { AppearanceIdentity, AppearanceRecipe } from "../contracts/appearance";
import { SeededRandom } from "../random/seeded-random";
import { type Appearance, GeneratorVersion } from "./catalog";
import { Palette, Palettes } from "./palette";
import { Accessory, EyeStyle, MouthStyle } from "./parts";
import { Silhouette, Silhouettes } from "./silhouette";
export class AppearanceGenerator {
  static readonly CURRENT = new AppearanceGenerator(GeneratorVersion.CURRENT);
  private constructor(private readonly version: GeneratorVersion) {}
  create(seed: number): AppearanceIdentity {
    return { seed, generatorVersion: this.version.value(), recipe: this.seededRecipe(seed) };
  }
  generate(identity: AppearanceIdentity): Appearance {
    if (this.version.matches(identity.generatorVersion)) {
      return { ...identity, fallback: false, ...identity.recipe };
    }
    return { ...identity, fallback: true, ...this.fallbackParts() };
  }
  reroll(current: AppearanceIdentity, entropy: number): AppearanceIdentity {
    const candidate = entropy >>> 0;
    const seed = candidate === current.seed ? (candidate + 1) >>> 0 : candidate;
    return this.create(seed);
  }
  private fallbackParts() {
    return {
      silhouette: Silhouette.GHOST.name,
      paletteId: Palette.MOONLIGHT.name,
      eyes: EyeStyle.ROUND.name,
      mouth: MouthStyle.GRIN.name,
      accessory: Accessory.NONE.name,
    };
  }
  private seededRecipe(seed: number): AppearanceRecipe {
    const random = new SeededRandom(seed);
    const silhouette = Silhouettes.ALL.find(random.pick(Silhouettes.ALL.names()));
    return {
      silhouette: silhouette.name,
      paletteId: random.pick(Palettes.ALL.names()),
      eyes: random.pick(silhouette.eyes()),
      mouth: random.pick(silhouette.mouths()),
      accessory: random.pick(silhouette.accessories()),
    };
  }
}
