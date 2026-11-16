import { useState } from "react";
import "./styles.css";
import { Expression, type ExpressionName } from "../../core/appearance/expression";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { Template } from "../../core/ui/text/template";
import { ExpressionPicker } from "./expression-picker";
import { GalleryGrid } from "./gallery-grid";
import { GallerySeeds } from "./gallery-seeds";

export function MonsterGallery() {
  const [expression, setExpression] = useState<ExpressionName>(Expression.NEUTRAL.name);
  const seeds = GallerySeeds.STANDARD.list();
  return (
    <section className="gallery">
      <PageHeading title={EN.gallery.title} />
      <p className="lede">{new Template(EN.gallery.intro).fill({ count: seeds.length })}</p>
      <p className="notice">{EN.gallery.rules}</p>
      <ExpressionPicker expression={expression} onChoose={setExpression} />
      <GalleryGrid seeds={seeds} expression={expression} />
    </section>
  );
}
