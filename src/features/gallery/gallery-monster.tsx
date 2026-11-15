import { GeneratorVersion } from "../../core/appearance/catalog";
import type { ExpressionName } from "../../core/appearance/expression";
import EN from "../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import { PortraitSize } from "../../core/ui/portrait-size";
import { Template } from "../../core/ui/text/template";

export type GalleryMonsterProps = { readonly seed: number; readonly expression: ExpressionName };
export function GalleryMonster({ seed, expression }: GalleryMonsterProps) {
  const name = new Template(EN.gallery.seed).fill({ seed });
  const appearance = { seed, generatorVersion: GeneratorVersion.CURRENT.value() };
  return (
    <li>
      <MonsterPortrait
        appearance={appearance}
        name={name}
        expression={expression}
        size={PortraitSize.GALLERY_CELL.pixels()}
      />
      <span aria-hidden="true">{name}</span>
    </li>
  );
}
