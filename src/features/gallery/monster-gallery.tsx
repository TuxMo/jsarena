import { useState } from "react";
import {
  CURRENT_GENERATOR_VERSION,
  EXPRESSION,
  type Expression,
} from "../../core/appearance/catalog";
import { EN } from "../../core/ui/locale/en";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import { PageHeading } from "../../core/ui/page-header";
import { uiText } from "../../core/ui/text";
import { ExpressionPicker } from "./expression-picker";

const BOARD_CELL_SIZE = 60;

const SEED_COUNT = 24;

const SEED_START = 1_000;

const SEED_STRIDE = 7_919;

export const GALLERY_SEEDS: readonly number[] = Array.from(
  { length: SEED_COUNT },
  (_, index) => SEED_START + index * SEED_STRIDE,
);

export function MonsterGallery() {
  const [expression, setExpression] = useState<Expression>(EXPRESSION.neutral);
  return (
    <section className="gallery">
      <PageHeading title={EN.gallery.title} />
      <p className="lede">{uiText(EN.gallery.intro, { count: GALLERY_SEEDS.length })}</p>
      <p className="notice">{EN.gallery.rules}</p>
      <ExpressionPicker expression={expression} onChoose={setExpression} />
      <ul className="gallery-grid" aria-label={EN.gallery.list}>
        {GALLERY_SEEDS.map((seed) => (
          <GalleryMonster key={seed} seed={seed} expression={expression} />
        ))}
      </ul>
    </section>
  );
}

function GalleryMonster({
  seed,
  expression,
}: {
  readonly seed: number;
  readonly expression: Expression;
}) {
  const name = uiText(EN.gallery.seed, { seed });
  return (
    <li>
      <MonsterPortrait
        appearance={{ seed, generatorVersion: CURRENT_GENERATOR_VERSION }}
        name={name}
        expression={expression}
        size={BOARD_CELL_SIZE}
      />
      <span aria-hidden="true">{name}</span>
    </li>
  );
}
