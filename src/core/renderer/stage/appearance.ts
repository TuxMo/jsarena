import { AppearanceGenerator } from "../../appearance/generator";
import type { Combatant } from "../../replay/record";
import { AppearanceTextures } from "../textures";

export class StageAppearance {
  constructor(private readonly combatant: Combatant) {}
  appearance() {
    return AppearanceGenerator.CURRENT.generate(this.combatant.appearance);
  }
  layers(): ReadonlyMap<string, string> {
    return new AppearanceTextures(this.appearance()).layers();
  }
}
