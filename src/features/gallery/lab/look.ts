import { AppearanceGenerator } from "../../../core/appearance/generator";
import { Silhouettes } from "../../../core/appearance/silhouette";
import type {
  AccessoryName,
  AppearanceIdentity,
  EyeStyleName,
  MouthStyleName,
  PaletteName,
  SilhouetteName,
} from "../../../core/contracts/appearance";

export class LabLook {
  constructor(
    private readonly current: AppearanceIdentity,
    private readonly prior: AppearanceIdentity | undefined = undefined,
  ) {}
  identity(): AppearanceIdentity {
    return this.current;
  }
  previous(): LabLook {
    return new LabLook(this.prior ?? this.current);
  }
  rerolled(entropy: number): LabLook {
    return new LabLook(AppearanceGenerator.CURRENT.reroll(this.current, entropy), this.current);
  }
  withSilhouette(name: SilhouetteName): LabLook {
    const shape = Silhouettes.ALL.find(name);
    const recipe = {
      ...this.current.recipe,
      silhouette: name,
      eyes: shape.eyes()[0] as EyeStyleName,
      mouth: shape.mouths()[0] as MouthStyleName,
      accessory: shape.accessories()[0] as AccessoryName,
    };
    return new LabLook({ ...this.current, recipe }, this.prior);
  }
  withPalette(paletteId: PaletteName): LabLook {
    return this.withRecipe({ ...this.current.recipe, paletteId });
  }
  withEyes(eyes: EyeStyleName): LabLook {
    return this.withRecipe({ ...this.current.recipe, eyes });
  }
  withMouth(mouth: MouthStyleName): LabLook {
    return this.withRecipe({ ...this.current.recipe, mouth });
  }
  withAccessory(accessory: AccessoryName): LabLook {
    return this.withRecipe({ ...this.current.recipe, accessory });
  }
  private withRecipe(recipe: AppearanceIdentity["recipe"]): LabLook {
    return new LabLook({ ...this.current, recipe }, this.prior);
  }
}
