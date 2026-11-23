import type {
  AccessoryName,
  AppearanceIdentity,
  EyeStyleName,
  MouthStyleName,
  PaletteName,
  SilhouetteName,
} from "../../contracts/appearance";
import { AppearanceGenerator } from "../generator";
import { Silhouettes } from "../silhouette";

export class AppearanceLook {
  constructor(
    private readonly current: AppearanceIdentity,
    private readonly prior: AppearanceIdentity | undefined = undefined,
  ) {}
  identity(): AppearanceIdentity {
    return this.current;
  }
  recipe(): AppearanceIdentity["recipe"] {
    return this.current.recipe;
  }
  nextSeed(): number {
    return this.current.seed + 1;
  }
  previous(): AppearanceLook {
    return new AppearanceLook(this.prior ?? this.current);
  }
  rerolled(entropy: number): AppearanceLook {
    return new AppearanceLook(
      AppearanceGenerator.CURRENT.reroll(this.current, entropy),
      this.current,
    );
  }
  withSilhouette(name: SilhouetteName): AppearanceLook {
    const shape = Silhouettes.ALL.find(name);
    const recipe = {
      ...this.current.recipe,
      silhouette: name,
      eyes: shape.eyes()[0] as EyeStyleName,
      mouth: shape.mouths()[0] as MouthStyleName,
      accessory: shape.accessories()[0] as AccessoryName,
    };
    return new AppearanceLook({ ...this.current, recipe }, this.prior);
  }
  withPalette(paletteId: PaletteName): AppearanceLook {
    return this.withRecipe({ ...this.current.recipe, paletteId });
  }
  withEyes(eyes: EyeStyleName): AppearanceLook {
    return this.withRecipe({ ...this.current.recipe, eyes });
  }
  withMouth(mouth: MouthStyleName): AppearanceLook {
    return this.withRecipe({ ...this.current.recipe, mouth });
  }
  withAccessory(accessory: AccessoryName): AppearanceLook {
    return this.withRecipe({ ...this.current.recipe, accessory });
  }
  private withRecipe(recipe: AppearanceIdentity["recipe"]): AppearanceLook {
    return new AppearanceLook({ ...this.current, recipe }, this.prior);
  }
}
