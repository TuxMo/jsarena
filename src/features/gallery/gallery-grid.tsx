import type { ExpressionName } from "../../core/appearance/expression";
import EN from "../../core/ui/locale/en.json";
import { GalleryMonster } from "./gallery-monster";
export type GalleryGridProps = {
  readonly seeds: readonly number[];
  readonly expression: ExpressionName;
};
export function GalleryGrid({ seeds, expression }: GalleryGridProps) {
  return (
    <ul className="gallery-grid" aria-label={EN.gallery.list}>
      {seeds.map((seed) => (
        <GalleryMonster key={seed} seed={seed} expression={expression} />
      ))}
    </ul>
  );
}
