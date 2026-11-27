import type { Appearance } from "../../appearance/catalog";
import { Accessory } from "../../appearance/parts";
import EN from "../locale/frame.en.json";
import { Template } from "./template";

export class LookDescriber {
  constructor(private readonly appearance: Appearance) {}

  text(): string {
    return this.appearance.fallback ? EN.look.fallback : this.described();
  }

  private described(): string {
    const { look } = EN;
    const { paletteId, silhouette, eyes, mouth, accessory } = this.appearance;
    const sentence = accessory === Accessory.NONE.name ? look.plain : look.accessorized;
    return new Template(sentence).fill({
      palette: look.palettes[paletteId],
      silhouette: look.silhouettes[silhouette],
      eyes: look.eyes[eyes],
      mouth: look.mouths[mouth],
      accessory: look.accessories[accessory],
    });
  }
}
